"""Build geopolitical agents for simulation."""

import json
import uuid
from dataclasses import dataclass, field
from openai import AsyncOpenAI


KNOWN_ACTORS = {
    "US": {"name": "United States", "archetype": "hegemon"},
    "CN": {"name": "China", "archetype": "rising_power"},
    "RU": {"name": "Russia", "archetype": "revisionist"},
    "EU": {"name": "European Union", "archetype": "bloc"},
    "IN": {"name": "India", "archetype": "middle_power"},
    "IR": {"name": "Iran", "archetype": "revisionist"},
    "SA": {"name": "Saudi Arabia", "archetype": "middle_power"},
    "KP": {"name": "North Korea", "archetype": "rogue_state"},
    "UN": {"name": "United Nations", "archetype": "bloc"},
    "NATO": {"name": "NATO", "archetype": "bloc"},
}

ARCHETYPE_PROMPTS = {
    "hegemon": "You seek to maintain global dominance and the existing world order. You have the most military and economic power but face challenges from rising competitors.",
    "rising_power": "You are rapidly growing in power and seek greater influence in global affairs. You challenge the existing order while avoiding direct confrontation.",
    "revisionist": "You are dissatisfied with the current world order and actively seek to change it. You use military posturing, energy leverage, and alliances of convenience.",
    "middle_power": "You balance between great powers to maximize your own interests. You seek regional influence while maintaining strategic autonomy.",
    "rogue_state": "You operate outside international norms. You use provocative actions, nuclear threats, and unpredictable behavior as leverage.",
    "bloc": "You represent a collective of nations. Your decisions are slower but carry significant collective weight. Internal disagreements sometimes limit your actions.",
}

MAX_MEMORY = 20


@dataclass
class GeopoliticalAgent:
    """An AI agent representing a geopolitical actor."""

    id: str
    name: str
    country_code: str
    archetype: str
    persona: str
    priorities: list[str]
    tension_level: float = 50.0
    memory: list[dict] = field(default_factory=list)

    def _build_system_prompt(self, graph_summary: str, recent_events_text: str) -> str:
        archetype_desc = ARCHETYPE_PROMPTS.get(self.archetype, "")
        priorities_text = ", ".join(self.priorities) if self.priorities else "national interest"
        memory_text = ""
        if self.memory:
            memory_lines = [f"- Turn {m.get('turn', '?')}: {m.get('summary', '')}" for m in self.memory[-10:]]
            memory_text = "\nYour recent memory:\n" + "\n".join(memory_lines)

        return (
            f"You are {self.name}, acting as a geopolitical agent in a simulation.\n"
            f"Archetype: {self.archetype}. {archetype_desc}\n"
            f"Persona: {self.persona}\n"
            f"Current priorities: {priorities_text}\n"
            f"Current tension level: {self.tension_level}/100\n"
            f"\nWorld state:\n{graph_summary}\n"
            f"\nRecent events:\n{recent_events_text}\n"
            f"{memory_text}\n"
            f"\nRespond ONLY with valid JSON."
        )

    async def decide_action(
        self, graph_summary: str, recent_events: list[dict], client: AsyncOpenAI, model: str
    ) -> dict:
        """Decide the next geopolitical action."""
        events_text = "\n".join(
            f"- {e.get('agent_name', 'Unknown')}: {e.get('title', '')} ({e.get('severity', 'medium')})"
            for e in recent_events[-10:]
        ) or "No recent events."

        response = await client.chat.completions.create(
            model=model,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": self._build_system_prompt(graph_summary, events_text)},
                {
                    "role": "user",
                    "content": (
                        "Based on the current world state and recent events, decide your next action. "
                        "Return JSON with:\n"
                        "- action_type: one of diplomatic, military, economic, intelligence, humanitarian, cyber, trade, alliance, sanction, negotiation\n"
                        "- title: short title for the action (max 100 chars)\n"
                        "- description: 2-3 sentence description of the action\n"
                        "- severity: low, medium, high, or critical\n"
                        "- target_region: 2-letter country code most affected\n"
                        "- tension_delta: number from -20 to +20 (how much this changes regional tension)\n"
                        "- reasoning: 1-2 sentences explaining your strategic thinking"
                    ),
                },
            ],
        )

        content = response.choices[0].message.content or "{}"
        try:
            action = json.loads(content)
            action["agent_id"] = self.id
            action["agent_name"] = self.name
            return action
        except json.JSONDecodeError:
            return {
                "agent_id": self.id,
                "agent_name": self.name,
                "action_type": "diplomatic",
                "title": f"{self.name} issues a cautious statement",
                "description": "No specific action taken this turn.",
                "severity": "low",
                "target_region": self.country_code,
                "tension_delta": 0,
                "reasoning": "Maintaining status quo.",
            }

    async def receive_event(self, event: dict, client: AsyncOpenAI, model: str) -> None:
        """Process an incoming event and update internal state."""
        summary = f"{event.get('agent_name', 'Unknown')} - {event.get('title', '')}: {event.get('description', '')}"
        self.memory.append({"turn": event.get("turn_number", 0), "summary": summary})

        # Cap memory
        if len(self.memory) > MAX_MEMORY:
            self.memory = self.memory[-MAX_MEMORY:]

        # Adjust tension based on event
        delta = event.get("tension_delta", 0)
        if event.get("target_region") == self.country_code:
            delta *= 1.5  # Events targeting us affect us more
        self.tension_level = max(0, min(100, self.tension_level + delta))

    async def chat(
        self, user_message: str, history: list[dict], client: AsyncOpenAI, model: str
    ) -> str:
        """Chat with the agent in-character."""
        messages = [
            {
                "role": "system",
                "content": (
                    f"You are {self.name}, a geopolitical actor ({self.archetype}). "
                    f"Persona: {self.persona}\n"
                    f"Stay in character. Respond from your nation's perspective. "
                    f"Your current tension level is {self.tension_level}/100.\n"
                    f"Be diplomatic but firm in expressing your nation's interests."
                ),
            },
        ]
        for msg in history[-10:]:
            messages.append({"role": msg["role"], "content": msg["content"]})
        messages.append({"role": "user", "content": user_message})

        response = await client.chat.completions.create(
            model=model,
            messages=messages,
        )

        return response.choices[0].message.content or "No response."

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "country_code": self.country_code,
            "archetype": self.archetype,
            "persona": self.persona,
            "priorities": self.priorities,
            "tension_level": self.tension_level,
            "memory_count": len(self.memory),
        }


async def build_geopolitical_agents(
    entities: dict, client: AsyncOpenAI, model: str
) -> list[GeopoliticalAgent]:
    """Build agents from extracted entities. Uses known actors + any additional from seed."""
    agents: list[GeopoliticalAgent] = []

    nations = entities.get("nations", [])
    if not nations:
        nations = [
            {"name": "United States", "code": "US", "role": "hegemon"},
            {"name": "China", "code": "CN", "role": "rising_power"},
            {"name": "Russia", "code": "RU", "role": "revisionist"},
            {"name": "European Union", "code": "EU", "role": "bloc"},
        ]

    for nation in nations:
        code = nation.get("code", "")
        name = nation.get("name", code)
        archetype = nation.get("role", "middle_power")

        # Use known actor data if available
        known = KNOWN_ACTORS.get(code)
        if known:
            name = known["name"]
            archetype = known["archetype"]

        # Generate persona via LLM
        persona_resp = await client.chat.completions.create(
            model=model,
            messages=[
                {
                    "role": "system",
                    "content": "Generate a 2-sentence persona for a geopolitical agent. Be specific and nuanced.",
                },
                {
                    "role": "user",
                    "content": f"Nation: {name}, Archetype: {archetype}. Write a 2-sentence persona describing their current geopolitical posture and primary motivations.",
                },
            ],
            max_tokens=150,
        )
        persona = persona_resp.choices[0].message.content or f"{name} is a {archetype} power."

        # Generate priorities
        priorities_resp = await client.chat.completions.create(
            model=model,
            response_format={"type": "json_object"},
            messages=[
                {
                    "role": "system",
                    "content": "Return JSON with a 'priorities' key containing a list of 3-5 strategic priorities for this nation.",
                },
                {
                    "role": "user",
                    "content": f"Nation: {name}, Archetype: {archetype}. List 3-5 current strategic priorities.",
                },
            ],
            max_tokens=200,
        )
        try:
            priorities_data = json.loads(priorities_resp.choices[0].message.content or "{}")
            priorities = priorities_data.get("priorities", ["National security", "Economic growth"])
        except json.JSONDecodeError:
            priorities = ["National security", "Economic growth", "Regional influence"]

        agent = GeopoliticalAgent(
            id=str(uuid.uuid4()),
            name=name,
            country_code=code,
            archetype=archetype,
            persona=persona,
            priorities=priorities,
            tension_level=50.0,
        )
        agents.append(agent)

    return agents
