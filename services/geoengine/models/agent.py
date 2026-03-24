from pydantic import BaseModel
from typing import Optional


class AgentInfo(BaseModel):
    id: str
    name: str
    country_code: str
    archetype: str
    persona: str
    priorities: list[str]
    tension_level: float = 50.0


class ChatRequest(BaseModel):
    agent_id: str
    scenario_id: str
    message: str
    history: Optional[list[dict]] = None


class ChatResponse(BaseModel):
    agent_name: str
    response: str
    in_character: bool = True
