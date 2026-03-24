"""Simulation endpoints for starting, stepping, and running simulations."""

import asyncio
from fastapi import APIRouter, HTTPException, BackgroundTasks

from ..core.engine import GeoSimEngine
from ..models.scenario import (
    StartSimulationRequest,
    RunSimulationRequest,
    StepRequest,
    InjectRequest,
)

router = APIRouter(prefix="/simulate", tags=["simulation"])

# In-memory simulation state — active simulations live here during execution
active_sims: dict[str, GeoSimEngine] = {}


@router.post("/start")
async def start_simulation(req: StartSimulationRequest):
    """Initialize a new simulation: extract entities, build agents, create world graph."""
    if req.scenario_id in active_sims:
        raise HTTPException(status_code=409, detail="Simulation already active for this scenario")

    engine = GeoSimEngine(
        scenario_id=req.scenario_id,
        seed_text=req.seed_text,
        max_turns=req.max_turns,
    )

    agents = await engine.initialize(callback_url=req.callback_url)
    active_sims[req.scenario_id] = engine

    return {
        "status": "initialized",
        "scenario_id": req.scenario_id,
        "agents": agents,
        "total_agents": len(agents),
    }


@router.post("/step/{scenario_id}")
async def step_simulation(scenario_id: str, req: StepRequest):
    """Advance the simulation by N turns."""
    engine = active_sims.get(scenario_id)
    if not engine:
        raise HTTPException(status_code=404, detail="No active simulation for this scenario")

    all_events = []
    for _ in range(req.count):
        if engine.current_turn >= engine.max_turns:
            break
        events = await engine.step_forward(callback_url=req.callback_url)
        all_events.extend(events)

    return {
        "status": "stepped",
        "scenario_id": scenario_id,
        "current_turn": engine.current_turn,
        "events": all_events,
    }


@router.post("/run/{scenario_id}")
async def run_simulation(scenario_id: str, req: RunSimulationRequest, background_tasks: BackgroundTasks):
    """Run the full simulation (all remaining turns) in background."""
    engine = active_sims.get(scenario_id)
    if not engine:
        raise HTTPException(status_code=404, detail="No active simulation for this scenario")

    remaining = min(req.num_turns, engine.max_turns - engine.current_turn)

    # Run in background so we don't block the response
    background_tasks.add_task(engine.run_full, remaining, req.callback_url)

    return {
        "status": "running",
        "scenario_id": scenario_id,
        "remaining_turns": remaining,
    }


@router.post("/inject")
async def inject_event(req: InjectRequest):
    """Inject an external event into a running simulation."""
    engine = active_sims.get(req.scenario_id)
    if not engine:
        raise HTTPException(status_code=404, detail="No active simulation for this scenario")

    events = await engine.inject_event(req.event_text, req.target_agents)

    # Send webhook if provided
    if req.callback_url:
        await engine._send_webhook(req.callback_url, events)

    return {"status": "injected", "events": events}


@router.get("/status/{scenario_id}")
async def get_status(scenario_id: str):
    """Get the current status of a simulation."""
    engine = active_sims.get(scenario_id)
    if not engine:
        return {"status": "not_found", "scenario_id": scenario_id, "current_turn": 0}

    return {
        "status": engine.status,
        "scenario_id": scenario_id,
        "current_turn": engine.current_turn,
        "total_agents": len(engine.agents),
        "total_events": len(engine.events),
    }
