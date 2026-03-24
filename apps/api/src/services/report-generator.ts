import { getPool } from "../config/database.js";
import { geoengineClient } from "./geoengine-client.js";
import type { Report } from "@geosim/shared-types";

export async function generateReport(scenarioId: string): Promise<Report> {
  // Call GeoEngine to generate the report
  const reportData = await geoengineClient.generateReport(scenarioId) as Record<string, unknown>;

  // Persist to database
  const pool = getPool();
  const { rows } = await pool.query(
    `INSERT INTO reports (scenario_id, title, executive_summary, risk_metrics, timeline, agent_analysis, recommendations, overall_risk_score)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING *`,
    [
      scenarioId,
      reportData.title ?? "Simulation Report",
      reportData.executive_summary ?? "",
      JSON.stringify(reportData.risk_metrics ?? []),
      JSON.stringify(reportData.timeline ?? []),
      JSON.stringify(reportData.agent_analysis ?? []),
      JSON.stringify(reportData.recommendations ?? []),
      reportData.overall_risk_score ?? 0,
    ]
  );

  return rows[0] as Report;
}
