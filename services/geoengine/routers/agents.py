"""Agent endpoints for listing agents and chatting."""

from fastapi import APIRouter, HTTPException

from ..models.agent import ChatRequest, ChatResponse
from .simulation import active_sims

router = APIRouter(prefix="/agents", tags=["agents"])


@router.get("/{scenario_id}")
async def get_agents(scenario_id: str):
    """Get all agents for a scenario."""
    engine = active_sims.get(scenario_id)
    if not engine:
        raise HTTPException(status_code=404, detail="No active simulation for this scenario")

    return {"agents": [a.to_dict() for a in engine.agents]}


@router.post("/chat")
async def chat_with_agent(req: ChatRequest):
    """Chat with a specific agent in-character."""
    engine = active_sims.get(req.scenario_id)
    if not engine:
        raise HTTPException(status_code=404, detail="No active simulation for this scenario")

    agent = next((a for a in engine.agents if a.id == req.agent_id), None)
    if not agent:
        # Try matching by name
        agent = next((a for a in engine.agents if a.name == req.agent_id), None)
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")

    history = req.history or []
    response = await agent.chat(req.message, history, engine.client, engine.model)

    return ChatResponse(
        agent_name=agent.name,
        response=response,
        in_character=True,
    )
