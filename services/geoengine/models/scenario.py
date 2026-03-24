from pydantic import BaseModel
from typing import Optional


class StartSimulationRequest(BaseModel):
    scenario_id: str
    seed_text: str
    max_turns: int = 10
    callback_url: str = ""


class RunSimulationRequest(BaseModel):
    num_turns: int = 10
    callback_url: str = ""


class StepRequest(BaseModel):
    count: int = 1
    callback_url: str = ""


class InjectRequest(BaseModel):
    scenario_id: str
    event_text: str
    target_agents: Optional[list[str]] = None
    callback_url: str = ""


class SimulationStatusResponse(BaseModel):
    status: str
    scenario_id: str
    current_turn: int = 0
    total_agents: int = 0
