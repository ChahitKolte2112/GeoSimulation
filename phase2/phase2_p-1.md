# Phase 2: Database, Express API & WebSocket

## Goal
Standing API server with PostgreSQL schema, CRUD endpoints, and WebSocket broadcast.

## Key Files
- `apps/api/src/index.ts` — Express + WS entry
- `apps/api/src/db/migrations/001_initial_schema.sql` — Full DDL
- `apps/api/src/routes/scenarios.ts` — CRUD + run/step/inject
- `apps/api/src/services/websocket.ts` — Room-based WS
- `apps/api/src/services/geoengine-client.ts` — HTTP client to Python
