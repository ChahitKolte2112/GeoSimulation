import { getPool } from "../../config/database.js";
import type { Agent, AgentMessage } from "@geosim/shared-types";

export async function getAgentsByScenario(scenarioId: string): Promise<Agent[]> {
  const pool = getPool();
  const { rows } = await pool.query(
    "SELECT * FROM agents WHERE scenario_id = $1 ORDER BY name",
    [scenarioId]
  );
  return rows as Agent[];
}

export async function getAgent(id: string): Promise<Agent | null> {
  const pool = getPool();
  const { rows } = await pool.query("SELECT * FROM agents WHERE id = $1", [id]);
  return (rows[0] as Agent) ?? null;
}

export async function createAgent(data: {
  scenario_id: string;
  name: string;
  country_code: string;
  archetype: string;
  persona: string;
  priorities: string[];
}): Promise<Agent> {
  const pool = getPool();
  const { rows } = await pool.query(
    `INSERT INTO agents (scenario_id, name, country_code, archetype, persona, priorities)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [data.scenario_id, data.name, data.country_code, data.archetype, data.persona, JSON.stringify(data.priorities)]
  );
  return rows[0] as Agent;
}

export async function getAgentMessages(agentId: string, scenarioId: string, limit = 50): Promise<AgentMessage[]> {
  const pool = getPool();
  const { rows } = await pool.query(
    `SELECT * FROM agent_messages
     WHERE agent_id = $1 AND scenario_id = $2
     ORDER BY created_at DESC LIMIT $3`,
    [agentId, scenarioId, limit]
  );
  return (rows as AgentMessage[]).reverse();
}

export async function createAgentMessage(data: {
  agent_id: string;
  scenario_id: string;
  role: string;
  content: string;
}): Promise<AgentMessage> {
  const pool = getPool();
  const { rows } = await pool.query(
    `INSERT INTO agent_messages (agent_id, scenario_id, role, content)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [data.agent_id, data.scenario_id, data.role, data.content]
  );
  return rows[0] as AgentMessage;
}
