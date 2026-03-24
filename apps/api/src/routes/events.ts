import { Router } from "express";
import { asyncHandler, AppError } from "../middleware/error-handler.js";
import * as eventQueries from "../db/queries/events.js";
import * as scenarioQueries from "../db/queries/scenarios.js";
import { broadcastToScenario } from "../services/websocket.js";

const router = Router();

function param(req: { params: Record<string, unknown> }, key: string): string {
  return req.params[key] as string;
}

// Webhook: GeoEngine posts events here
router.post("/webhook", asyncHandler(async (req, res) => {
  const { scenario_id, events, tensions, status, current_turn } = req.body;

  if (!scenario_id) {
    throw new AppError(400, "scenario_id is required");
  }

  // Store events
  if (events && Array.isArray(events)) {
    for (const event of events) {
      const stored = await eventQueries.createSimulationEvent({
        scenario_id,
        turn_number: event.turn_number ?? current_turn ?? 0,
        agent_id: event.agent_id,
        agent_name: event.agent_name ?? "System",
        event_type: event.event_type ?? "diplomatic",
        title: event.title ?? "Event",
        description: event.description ?? "",
        severity: event.severity ?? "medium",
        target_region: event.target_region ?? "",
        tension_delta: event.tension_delta ?? 0,
        metadata: event.metadata,
      });

      // Broadcast each event to WS room
      broadcastToScenario(scenario_id, {
        type: "simulation_event",
        data: stored,
      });
    }
  }

  // Store tensions
  if (tensions && Array.isArray(tensions)) {
    for (const tension of tensions) {
      await eventQueries.upsertRegionTension({
        scenario_id,
        region_code: tension.region_code,
        region_name: tension.region_name ?? tension.region_code,
        tension_level: tension.tension_level ?? 0,
        turn_number: current_turn ?? 0,
        contributing_factors: tension.contributing_factors ?? [],
      });
    }

    // Broadcast tension update
    const allTensions = await eventQueries.getRegionTensions(scenario_id);
    broadcastToScenario(scenario_id, {
      type: "tension_update",
      data: allTensions,
    });
  }

  // Update scenario status
  if (status) {
    await scenarioQueries.updateScenarioStatus(scenario_id, status, current_turn);
    broadcastToScenario(scenario_id, {
      type: "simulation_status",
      data: { scenario_id, status, current_turn: current_turn ?? 0 },
    });

    if (status === "completed") {
      broadcastToScenario(scenario_id, {
        type: "simulation_complete",
        data: { scenario_id, total_turns: current_turn ?? 0 },
      });
    }
  }

  res.json({ success: true });
}));

// Get events for a scenario (backfill for WS reconnect)
router.get("/:scenarioId", asyncHandler(async (req, res) => {
  const { after, limit } = req.query;
  const events = await eventQueries.getEventsByScenario(
    param(req, "scenarioId"),
    after as string | undefined,
    limit ? parseInt(limit as string) : 100
  );
  res.json({ success: true, data: events });
}));

export default router;
