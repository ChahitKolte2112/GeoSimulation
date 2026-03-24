import { Router } from "express";
import { asyncHandler } from "../middleware/error-handler.js";
import * as eventQueries from "../db/queries/events.js";

const router = Router();

function param(req: { params: Record<string, unknown> }, key: string): string {
  return req.params[key] as string;
}

// Get current tensions for a scenario
router.get("/:scenarioId/tensions", asyncHandler(async (req, res) => {
  const tensions = await eventQueries.getRegionTensions(param(req, "scenarioId"));
  res.json({ success: true, data: tensions });
}));

export default router;
