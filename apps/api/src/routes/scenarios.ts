import { Router } from "express";
import { z } from "zod";
import { asyncHandler, AppError } from "../middleware/error-handler.js";
import { simulationLimiter } from "../middleware/rate-limit.js";
import * as scenarioQueries from "../db/queries/scenarios.js";
import * as agentQueries from "../db/queries/agents.js";
import { geoengineClient } from "../services/geoengine-client.js";
import { broadcastToScenario } from "../services/websocket.js";
import { config } from "../config/index.js";

const router = Router();

function param(req: { params: Record<string, unknown> }, key: string): string {
  return req.params[key] as string;
}

const createSchema = z.object({
  title: z.string().min(1).max(500),
  description: z.string().optional(),
  seed_text: z.string().min(10),
  max_turns: z.number().int().min(1).max(100).optional(),
});

const updateSchema = z.object({
  title: z.string().min(1).max(500).optional(),
  description: z.string().optional(),
  seed_text: z.string().min(10).optional(),
  max_turns: z.number().int().min(1).max(100).optional(),
});

// List scenarios
router.get("/", asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page as string) || 1;
  const perPage = parseInt(req.query.per_page as string) || 20;
  const { scenarios, total } = await scenarioQueries.listScenarios(page, perPage);

  res.json({ success: true, data: scenarios, total, page, per_page: perPage });
}));

// Get single scenario
router.get("/:id", asyncHandler(async (req, res) => {
  const scenario = await scenarioQueries.getScenario(param(req, "id"));
  if (!scenario) throw new AppError(404, "Scenario not found");
  res.json({ success: true, data: scenario });
}));

// Create scenario
router.post("/", asyncHandler(async (req, res) => {
  const data = createSchema.parse(req.body);
  const scenario = await scenarioQueries.createScenario(data, req.user!.id);
  res.status(201).json({ success: true, data: scenario });
}));

// Update scenario
router.put("/:id", asyncHandler(async (req, res) => {
  const data = updateSchema.parse(req.body);
  const scenario = await scenarioQueries.updateScenario(param(req, "id"), data);
  if (!scenario) throw new AppError(404, "Scenario not found");
  res.json({ success: true, data: scenario });
}));

// Delete scenario
router.delete("/:id", asyncHandler(async (req, res) => {
  const deleted = await scenarioQueries.deleteScenario(param(req, "id"));
  if (!deleted) throw new AppError(404, "Scenario not found");
  res.json({ success: true, message: "Scenario deleted" });
}));

// Run full simulation
router.post("/:id/run", simulationLimiter, asyncHandler(async (req, res) => {
  const scenario = await scenarioQueries.getScenario(param(req, "id"));
  if (!scenario) throw new AppError(404, "Scenario not found");
  if (scenario.status === "running") throw new AppError(409, "Simulation already running");

  await scenarioQueries.updateScenarioStatus(scenario.id, "running");
  broadcastToScenario(scenario.id, {
    type: "simulation_status",
    data: { scenario_id: scenario.id, status: "running", current_turn: 0 },
  });

  try {
    const result = await geoengineClient.startSimulation({
      scenario_id: scenario.id,
      seed_text: scenario.seed_text,
      max_turns: scenario.max_turns,
      callback_url: config.GEOENGINE_CALLBACK_URL,
    });

    // Persist agents to DB
    const agents = result.agents as Array<{
      id: string; name: string; country_code: string;
      archetype: string; persona: string; priorities: string[];
    }>;
    for (const agent of agents) {
      await agentQueries.createAgent({
        scenario_id: scenario.id,
        name: agent.name,
        country_code: agent.country_code,
        archetype: agent.archetype,
        persona: agent.persona,
        priorities: agent.priorities ?? [],
      });
    }

    // Start the full run in background
    geoengineClient.runSimulation(scenario.id, scenario.max_turns, config.GEOENGINE_CALLBACK_URL)
      .catch(async (err) => {
        console.error("Simulation run failed:", err);
        await scenarioQueries.updateScenarioStatus(scenario.id, "failed");
        broadcastToScenario(scenario.id, {
          type: "simulation_error",
          data: { scenario_id: scenario.id, error: "Simulation failed" },
        });
      });

    res.json({ success: true, data: { status: "running", agents } });
  } catch (err) {
    await scenarioQueries.updateScenarioStatus(scenario.id, "failed");
    throw new AppError(502, "Failed to start simulation engine");
  }
}));

// Step simulation
router.post("/:id/step", simulationLimiter, asyncHandler(async (req, res) => {
  const scenario = await scenarioQueries.getScenario(param(req, "id"));
  if (!scenario) throw new AppError(404, "Scenario not found");

  const count = parseInt(req.body.count) || 1;

  try {
    const result = await geoengineClient.stepSimulation({
      scenario_id: scenario.id,
      count,
      callback_url: config.GEOENGINE_CALLBACK_URL,
    });

    res.json({ success: true, data: result });
  } catch (err) {
    throw new AppError(502, "Failed to step simulation");
  }
}));

// Inject event into running simulation
router.post("/:id/inject", simulationLimiter, asyncHandler(async (req, res) => {
  const scenario = await scenarioQueries.getScenario(param(req, "id"));
  if (!scenario) throw new AppError(404, "Scenario not found");

  const { event_text, target_agents } = req.body;
  if (!event_text) throw new AppError(400, "event_text is required");

  try {
    const result = await geoengineClient.injectEvent({
      scenario_id: scenario.id,
      event_text,
      target_agents,
      callback_url: config.GEOENGINE_CALLBACK_URL,
    });

    res.json({ success: true, data: result });
  } catch (err) {
    throw new AppError(502, "Failed to inject event");
  }
}));

export default router;
