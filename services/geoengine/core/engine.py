"""GeoSimEngine — orchestrates multi-agent geopolitical simulation."""

import asyncio
import httpx
import networkx as nx
from openai import AsyncOpenAI

from .agent_factory import GeopoliticalAgent, build_geopolitical_agents
from .seed_extractor import extract_entities
from .graph_builder import build_knowledge_graph, graph_to_summary
from .report_agent import ReportAgent
from ..models.event import SimulationEvent, TensionUpdate, WebhookPayload
from ..config import settings

# Semaphore to limit concurrent LLM calls
LLM_SEMAPHORE = asyncio.Semaphore(3)


class GeoSimEngine:
    """Core simulation engine that manages agents and world state."""

    def __init__(self, scenario_id: str, seed_text: str, max_turns: int = 10):
        self.scenario_id = scenario_id
        self.seed_text = seed_text
        self.max_turns = max_turns
        self.current_turn = 0
        self.status = "initializing"

        self.agents: list[GeopoliticalAgent] = []
        self.graph: nx.DiGraph = nx.DiGraph()
        self.entities: dict = {}
        self.events: list[dict] = []
        self.tensions: dict[str, float] = {}

        self.client = AsyncOpenAI(api_key=settings.openai_api_key)
        self.model = settings.openai_model

    async def initialize(self, callback_url: str = "") -> list[dict]:
        """Extract entities from seed, build agents and knowledge graph."""
        self.status = "initializing"

        # Step 1: Extract entities from seed text
        self.entities = await extract_entities(self.seed_text, self.client, self.model)

        # Step 2: Build knowledge graph
        self.graph = build_knowledge_graph(self.entities)

        # Step 3: Initialize region tensions
        for region in self.entities.get("regions", []):
            code = region.get("code", "")
            self.tensions[code] = region.get("initial_tension", 30)

        # Ensure major regions have tension entries
        for nation in self.entities.get("nations", []):
            code = nation.get("code", "")
            if code and code not in self.tensions:
                self.tensions[code] = 30.0

        # Step 4: Build agents
        self.agents = await build_geopolitical_agents(self.entities, self.client, self.model)

        self.status = "ready"
        return [a.to_dict() for a in self.agents]

    async def step_forward(self, callback_url: str = "") -> list[dict]:
        """Run one simulation turn: each agent decides, effects propagate, tensions update."""
        self.current_turn += 1
        self.status = "running"
        turn_events: list[dict] = []

        graph_summary = graph_to_summary(self.graph)

        # Each agent decides an action (with concurrency limit)
        async def agent_decide(agent: GeopoliticalAgent) -> dict:
            async with LLM_SEMAPHORE:
                return await agent.decide_action(
                    graph_summary, self.events[-20:], self.client, self.model
                )

        tasks = [agent_decide(agent) for agent in self.agents]
        actions = await asyncio.gather(*tasks, return_exceptions=True)

        for action in actions:
            if isinstance(action, Exception):
                continue

            event = {
                **action,
                "turn_number": self.current_turn,
            }
            turn_events.append(event)
            self.events.append(event)

        # Propagate effects to all agents
        for event in turn_events:
            for agent in self.agents:
                if agent.id != event.get("agent_id"):
                    await agent.receive_event(event, self.client, self.model)

        # Update regional tensions
        self._compute_tensions(turn_events)

        # Send webhook callback
        if callback_url:
            await self._send_webhook(callback_url, turn_events)

        return turn_events

    async def run_full(self, num_turns: int, callback_url: str = "") -> None:
        """Run multiple turns sequentially, sending updates via webhook."""
        for _ in range(num_turns):
            if self.current_turn >= self.max_turns:
                break
            await self.step_forward(callback_url)

        # Mark complete
        self.status = "completed"
        if callback_url:
            payload = WebhookPayload(
                scenario_id=self.scenario_id,
                status="completed",
                current_turn=self.current_turn,
            )
            await self._post_webhook(callback_url, payload.model_dump())

    def _compute_tensions(self, turn_events: list[dict]) -> None:
        """Recalculate regional tensions based on events."""
        for event in turn_events:
            region = event.get("target_region", "")
            delta = event.get("tension_delta", 0)
            severity_multiplier = {
                "low": 0.5, "medium": 1.0, "high": 1.5, "critical": 2.0
            }.get(event.get("severity", "medium"), 1.0)

            if region:
                current = self.tensions.get(region, 30.0)
                new_val = max(0, min(100, current + delta * severity_multiplier))
                self.tensions[region] = new_val

        # Decay: tensions slowly drift toward 30 (baseline)
        for region in self.tensions:
            current = self.tensions[region]
            self.tensions[region] = current + (30 - current) * 0.05

    async def _send_webhook(self, callback_url: str, turn_events: list[dict]) -> None:
        """Send turn results to the API via webhook."""
        sim_events = [
            SimulationEvent(
                agent_id=e.get("agent_id", ""),
                agent_name=e.get("agent_name", ""),
                event_type=e.get("action_type", e.get("event_type", "diplomatic")),
                title=e.get("title", ""),
                description=e.get("description", ""),
                severity=e.get("severity", "medium"),
                target_region=e.get("target_region", ""),
                tension_delta=e.get("tension_delta", 0),
                turn_number=self.current_turn,
            )
            for e in turn_events
        ]

        tension_updates = [
            TensionUpdate(
                region_code=code,
                region_name=code,
                tension_level=level,
                contributing_factors=[
                    e.get("title", "")
                    for e in turn_events
                    if e.get("target_region") == code
                ],
            )
            for code, level in self.tensions.items()
        ]

        payload = WebhookPayload(
            scenario_id=self.scenario_id,
            events=sim_events,
            tensions=tension_updates,
            status="running",
            current_turn=self.current_turn,
        )

        await self._post_webhook(callback_url, payload.model_dump())

    async def _post_webhook(self, url: str, data: dict) -> None:
        """POST data to webhook URL with retry logic."""
        for attempt in range(3):
            try:
                async with httpx.AsyncClient(timeout=30) as http:
                    resp = await http.post(url, json=data)
                    resp.raise_for_status()
                    return
            except Exception as e:
                if attempt == 2:
                    print(f"Webhook failed after 3 attempts: {e}")
                await asyncio.sleep(2 ** attempt)

    async def inject_event(self, event_text: str, target_agents: list[str] | None = None) -> list[dict]:
        """Inject an external event into the simulation."""
        # Parse the injected event via LLM
        response = await self.client.chat.completions.create(
            model=self.model,
            response_format={"type": "json_object"},
            messages=[
                {
                    "role": "system",
                    "content": (
                        "Convert this event description into a structured simulation event. "
                        "Return JSON with: event_type, title, description, severity, target_region, tension_delta"
                    ),
                },
                {"role": "user", "content": event_text},
            ],
        )

        import json
        content = response.choices[0].message.content or "{}"
        try:
            event_data = json.loads(content)
        except json.JSONDecodeError:
            event_data = {
                "event_type": "diplomatic",
                "title": "Injected Event",
                "description": event_text,
                "severity": "medium",
                "target_region": "",
                "tension_delta": 5,
            }

        event_data["agent_name"] = "External Injection"
        event_data["turn_number"] = self.current_turn

        self.events.append(event_data)

        # Notify targeted agents (or all if none specified)
        agents_to_notify = self.agents
        if target_agents:
            agents_to_notify = [a for a in self.agents if a.id in target_agents or a.name in target_agents]

        for agent in agents_to_notify:
            await agent.receive_event(event_data, self.client, self.model)

        self._compute_tensions([event_data])

        return [event_data]

    async def generate_report(self, scenario_title: str = "") -> dict:
        """Generate a prediction report from all simulation data."""
        report_agent = ReportAgent(self.client, self.model)
        agents_data = []
        for agent in self.agents:
            d = agent.to_dict()
            d["action_count"] = sum(1 for e in self.events if e.get("agent_id") == agent.id)
            agents_data.append(d)

        return await report_agent.generate(
            scenario_title=scenario_title or f"Scenario {self.scenario_id}",
            seed_text=self.seed_text,
            events=self.events,
            agents=agents_data,
            tensions=self.tensions,
        )
