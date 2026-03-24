"""Extract geopolitical entities from seed text using LLM."""

import json
from openai import AsyncOpenAI


async def extract_entities(seed_text: str, client: AsyncOpenAI, model: str) -> dict:
    """Parse seed text into structured geopolitical entities.

    Returns dict with keys: nations, leaders, treaties, events, regions, relationships
    """
    response = await client.chat.completions.create(
        model=model,
        response_format={"type": "json_object"},
        messages=[
            {
                "role": "system",
                "content": (
                    "You are a geopolitical analyst. Extract structured entities from the "
                    "given scenario text. Return JSON with these keys:\n"
                    "- nations: list of {name, code, role} where role is one of: "
                    "hegemon, rising_power, revisionist, middle_power, rogue_state, bloc\n"
                    "- leaders: list of {name, nation, title}\n"
                    "- treaties: list of {name, parties, status}\n"
                    "- events: list of {description, severity, regions_affected}\n"
                    "- regions: list of {code, name, initial_tension (0-100)}\n"
                    "- relationships: list of {from, to, type, strength (-100 to 100)}\n\n"
                    "Always include at least the major global powers (US, China, Russia, EU) "
                    "even if not explicitly mentioned, as they are always relevant. "
                    "Assign initial tensions based on the scenario context."
                ),
            },
            {"role": "user", "content": seed_text},
        ],
    )

    content = response.choices[0].message.content or "{}"
    try:
        return json.loads(content)
    except json.JSONDecodeError:
        return {
            "nations": [
                {"name": "United States", "code": "US", "role": "hegemon"},
                {"name": "China", "code": "CN", "role": "rising_power"},
                {"name": "Russia", "code": "RU", "role": "revisionist"},
                {"name": "European Union", "code": "EU", "role": "bloc"},
            ],
            "leaders": [],
            "treaties": [],
            "events": [],
            "regions": [],
            "relationships": [],
        }
