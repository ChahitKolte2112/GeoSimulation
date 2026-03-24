"""Report generation endpoint."""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from .simulation import active_sims

router = APIRouter(prefix="/reports", tags=["reports"])


class GenerateReportRequest(BaseModel):
    scenario_id: str


@router.post("/generate")
async def generate_report(req: GenerateReportRequest):
    """Generate a prediction report from simulation data."""
    engine = active_sims.get(req.scenario_id)
    if not engine:
        raise HTTPException(status_code=404, detail="No active simulation for this scenario")

    if len(engine.events) == 0:
        raise HTTPException(status_code=400, detail="No simulation events to report on. Run the simulation first.")

    report = await engine.generate_report()
    return report
