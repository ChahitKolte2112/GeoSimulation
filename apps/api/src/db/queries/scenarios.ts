import { getPool } from "../../config/database.js";
import type { Scenario, CreateScenarioRequest, UpdateScenarioRequest } from "@geosim/shared-types";

export async function listScenarios(page = 1, perPage = 20): Promise<{ scenarios: Scenario[]; total: number }> {
  const pool = getPool();
  const offset = (page - 1) * perPage;

  const countResult = await pool.query("SELECT COUNT(*) FROM scenarios");
  const total = parseInt(countResult.rows[0]?.count ?? "0", 10);

  const { rows } = await pool.query(
    `SELECT * FROM scenarios ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
    [perPage, offset]
  );

  return { scenarios: rows as Scenario[], total };
}

export async function getScenario(id: string): Promise<Scenario | null> {
  const pool = getPool();
  const { rows } = await pool.query("SELECT * FROM scenarios WHERE id = $1", [id]);
  return (rows[0] as Scenario) ?? null;
}

export async function createScenario(data: CreateScenarioRequest, userId: string): Promise<Scenario> {
  const pool = getPool();
  const { rows } = await pool.query(
    `INSERT INTO scenarios (title, description, seed_text, max_turns, created_by)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [data.title, data.description ?? "", data.seed_text, data.max_turns ?? 10, userId]
  );
  return rows[0] as Scenario;
}

export async function updateScenario(id: string, data: UpdateScenarioRequest): Promise<Scenario | null> {
  const pool = getPool();

  const fields: string[] = [];
  const values: unknown[] = [];
  let idx = 1;

  if (data.title !== undefined) { fields.push(`title = $${idx++}`); values.push(data.title); }
  if (data.description !== undefined) { fields.push(`description = $${idx++}`); values.push(data.description); }
  if (data.seed_text !== undefined) { fields.push(`seed_text = $${idx++}`); values.push(data.seed_text); }
  if (data.max_turns !== undefined) { fields.push(`max_turns = $${idx++}`); values.push(data.max_turns); }
  if (data.status !== undefined) { fields.push(`status = $${idx++}`); values.push(data.status); }

  if (fields.length === 0) return getScenario(id);

  fields.push(`updated_at = NOW()`);
  values.push(id);

  const { rows } = await pool.query(
    `UPDATE scenarios SET ${fields.join(", ")} WHERE id = $${idx} RETURNING *`,
    values
  );
  return (rows[0] as Scenario) ?? null;
}

export async function deleteScenario(id: string): Promise<boolean> {
  const pool = getPool();
  const result = await pool.query("DELETE FROM scenarios WHERE id = $1", [id]);
  return (result.rowCount ?? 0) > 0;
}

export async function updateScenarioStatus(id: string, status: string, currentTurn?: number): Promise<void> {
  const pool = getPool();
  if (currentTurn !== undefined) {
    await pool.query(
      "UPDATE scenarios SET status = $1, current_turn = $2, updated_at = NOW() WHERE id = $3",
      [status, currentTurn, id]
    );
  } else {
    await pool.query(
      "UPDATE scenarios SET status = $1, updated_at = NOW() WHERE id = $2",
      [status, id]
    );
  }
}
