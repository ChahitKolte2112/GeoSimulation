from pydantic import BaseModel
from typing import Optional


class SimulationEvent(BaseModel):
    agent_id: str = ""
    agent_name: str = ""
    event_type: str = "diplomatic"
    title: str = ""
    description: str = ""
    severity: str = "medium"
    target_region: str = ""
    tension_delta: float = 0.0
    turn_number: int = 0
    metadata: Optional[dict] = None


class TensionUpdate(BaseModel):
    region_code: str
    region_name: str = ""
    tension_level: float = 0.0
    contributing_factors: list[str] = []


class WebhookPayload(BaseModel):
    scenario_id: str
    events: list[SimulationEvent] = []
    tensions: list[TensionUpdate] = []
    status: Optional[str] = None
    current_turn: int = 0
