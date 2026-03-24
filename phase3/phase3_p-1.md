# Phase 3: GeoEngine Python Simulation Engine

## Goal
FastAPI microservice running multi-agent geopolitical simulations with LLM-powered agents.

## Key Files
- `services/geoengine/main.py` — FastAPI entry
- `services/geoengine/core/engine.py` — GeoSimEngine class
- `services/geoengine/core/agent_factory.py` — Agent creation + GeopoliticalAgent class
- `services/geoengine/core/seed_extractor.py` — LLM entity extraction
- `services/geoengine/routers/simulation.py` — Simulation endpoints
