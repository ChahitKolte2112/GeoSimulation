import { getPool } from "../../config/database.js";
import type { SimulationEvent, RegionTension } from "@geosim/shared-types";

export async function createSimulationEvent(data: {
  scenario_id: string;
  turn_number: number;
  agent_id?: string;
  agent_name: string;
  event_type: string;
  title: string;
  description: string;
  severity: string;
  target_region: string;
  tension_delta: number;
  metadata?: Record<string, unknown>;
}): Promise<SimulationEvent> {
  const pool = getPool();
  const { rows } = await pool.query(
    `INSERT INTO simulation_events
     (scenario_id, turn_number, agent_id, agent_name, event_type, title, description, severity, target_region, tension_delta, metadata)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING *`,
    [
      data.scenario_id, data.turn_number, data.agent_id ?? null, data.agent_name,
      data.event_type, data.title, data.description, data.severity,
      data.target_region, data.tension_delta, JSON.stringify(data.metadata ?? {}),
    ]
  );
  return rows[0] as SimulationEvent;
}

export async function getEventsByScenario(
  scenarioId: string,
  after?: string,
  limit = 100
): Promise<SimulationEvent[]> {
  const pool = getPool();

  if (after) {
    const { rows } = await pool.query(
      `SELECT * FROM simulation_events
       WHERE scenario_id = $1 AND created_at > $2
       ORDER BY created_at ASC LIMIT $3`,
      [scenarioId, after, limit]
    );
    return rows as SimulationEvent[];
  }

  const { rows } = await pool.query(
    `SELECT * FROM simulation_events
     WHERE scenario_id = $1
     ORDER BY turn_number ASC, created_at ASC LIMIT $2`,
    [scenarioId, limit]
  );
  return rows as SimulationEvent[];
}

export async function getEventsByTurn(scenarioId: string, turn: number): Promise<SimulationEvent[]> {
  const pool = getPool();
  const { rows } = await pool.query(
    `SELECT * FROM simulation_events
     WHERE scenario_id = $1 AND turn_number = $2
     ORDER BY created_at ASC`,
    [scenarioId, turn]
  );
  return rows as SimulationEvent[];
}

export async function upsertRegionTension(data: {
  scenario_id: string;
  region_code: string;
  region_name: string;
  tension_level: number;
  turn_number: number;
  contributing_factors: string[];
}): Promise<RegionTension> {
  const pool = getPool();
  const { rows } = await pool.query(
    `INSERT INTO region_tensions (scenario_id, region_code, region_name, tension_level, turn_number, contributing_factors)
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT DO NOTHING
     RETURNING *`,
    [data.scenario_id, data.region_code, data.region_name, data.tension_level, data.turn_number, JSON.stringify(data.contributing_factors)]
  );
  // If conflict, return the latest for that region/scenario
  if (rows.length === 0) {
    const { rows: existing } = await pool.query(
      `SELECT * FROM region_tensions WHERE scenario_id = $1 AND region_code = $2 ORDER BY turn_number DESC LIMIT 1`,
      [data.scenario_id, data.region_code]
    );
    return existing[0] as RegionTension;
  }
  return rows[0] as RegionTension;
}

export async function getRegionTensions(scenarioId: string): Promise<RegionTension[]> {
  const pool = getPool();
  const { rows } = await pool.query(
    `SELECT DISTINCT ON (region_code) *
     FROM region_tensions
     WHERE scenario_id = $1
     ORDER BY region_code, turn_number DESC`,
    [scenarioId]
  );
  return rows as RegionTension[];
}
