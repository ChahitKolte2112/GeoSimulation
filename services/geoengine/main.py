"""GeoEngine — Geopolitical Simulation Engine API."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routers import simulation_router, agents_router, reports_router
from .config import settings

app = FastAPI(
    title="GeoEngine",
    description="Multi-agent geopolitical simulation engine",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(simulation_router)
app.include_router(agents_router)
app.include_router(reports_router)


@app.get("/health")
async def health():
    return {
        "status": "ok",
        "engine": "GeoEngine v1.0",
        "model": settings.openai_model,
        "has_api_key": bool(settings.openai_api_key),
    }
