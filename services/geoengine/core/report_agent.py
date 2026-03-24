"""Report generation agent — synthesizes simulation data into structured prediction reports."""

import json
from openai import AsyncOpenAI


class ReportAgent:
    """Synthesizes all simulation data into a structured report."""

    def __init__(self, client: AsyncOpenAI, model: str):
        self.client = client
        self.model = model

    async def generate(
        self,
        scenario_title: str,
        seed_text: str,
        events: list[dict],
        agents: list[dict],
        tensions: dict[str, float],
    ) -> dict:
        """Generate a comprehensive simulation report."""

        events_summary = "\n".join(
            f"Turn {e.get('turn_number', '?')}: [{e.get('severity', 'medium')}] "
            f"{e.get('agent_name', 'Unknown')} - {e.get('title', '')}: {e.get('description', '')}"
            for e in events[-50:]  # Last 50 events for context
        )

        agents_summary = "\n".join(
            f"- {a.get('name', 'Unknown')} ({a.get('archetype', '')}): "
            f"tension={a.get('tension_level', 0):.0f}/100, actions taken: {a.get('action_count', 0)}"
            for a in agents
        )

        tensions_summary = "\n".join(
            f"- {region}: {level:.0f}/100"
            for region, level in sorted(tensions.items(), key=lambda x: -x[1])
        )

        response = await self.client.chat.completions.create(
            model=self.model,
            response_format={"type": "json_object"},
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are a senior geopolitical analyst writing a simulation prediction report. "
                        "Produce a detailed, structured JSON report with these keys:\n"
                        "- title: string (report title)\n"
                        "- executive_summary: string (3-5 paragraph executive summary)\n"
                        "- risk_metrics: list of {category, score (0-100), trend (rising/stable/declining), description}\n"
                        "  Categories: Military Conflict, Economic Instability, Cyber Warfare, Diplomatic Breakdown, Humanitarian Crisis\n"
                        "- timeline: list of {turn, key_events (list of strings)}\n"
                        "- agent_analysis: list of {agent_name, country_code, behavior_summary, key_actions (list of strings)}\n"
                        "- recommendations: list of strings (5-8 policy recommendations)\n"
                        "- overall_risk_score: number 0-100\n\n"
                        "Be specific, analytical, and avoid vague generalities."
                    ),
                },
                {
                    "role": "user",
                    "content": (
                        f"Scenario: {scenario_title}\n\n"
                        f"Seed: {seed_text}\n\n"
                        f"Events log:\n{events_summary}\n\n"
                        f"Agent states:\n{agents_summary}\n\n"
                        f"Regional tensions:\n{tensions_summary}\n\n"
                        "Generate the prediction report."
                    ),
                },
            ],
            max_tokens=4000,
        )

        content = response.choices[0].message.content or "{}"
        try:
            report = json.loads(content)
            return report
        except json.JSONDecodeError:
            return {
                "title": f"Simulation Report: {scenario_title}",
                "executive_summary": "Report generation encountered an error. Raw data is available for manual analysis.",
                "risk_metrics": [],
                "timeline": [],
                "agent_analysis": [],
                "recommendations": ["Review simulation data manually"],
                "overall_risk_score": 50,
            }
