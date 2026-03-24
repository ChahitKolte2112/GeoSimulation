import { Router } from "express";
import { asyncHandler, AppError } from "../middleware/error-handler.js";
import { getPool } from "../config/database.js";
import { generateReport } from "../services/report-generator.js";
import type { Report } from "@geosim/shared-types";

const router = Router();

function param(req: { params: Record<string, unknown> }, key: string): string {
  return req.params[key] as string;
}

// Get report for a scenario
router.get("/:scenarioId", asyncHandler(async (req, res) => {
  const pool = getPool();
  const { rows } = await pool.query(
    "SELECT * FROM reports WHERE scenario_id = $1 ORDER BY generated_at DESC LIMIT 1",
    [param(req, "scenarioId")]
  );

  if (rows.length === 0) {
    throw new AppError(404, "No report found for this scenario");
  }

  res.json({ success: true, data: rows[0] as Report });
}));

// Generate a new report
router.post("/generate", asyncHandler(async (req, res) => {
  const { scenario_id } = req.body;
  if (!scenario_id) throw new AppError(400, "scenario_id is required");

  try {
    const report = await generateReport(scenario_id);
    res.status(201).json({ success: true, data: report });
  } catch (err) {
    throw new AppError(502, "Failed to generate report");
  }
}));

export default router;
