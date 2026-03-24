import { Router } from "express";
import { asyncHandler, AppError } from "../middleware/error-handler.js";
import * as agentQueries from "../db/queries/agents.js";
import { geoengineClient } from "../services/geoengine-client.js";

const router = Router();

function param(req: { params: Record<string, unknown> }, key: string): string {
  return req.params[key] as string;
}

// Get agents for a scenario
router.get("/:scenarioId", asyncHandler(async (req, res) => {
  const agents = await agentQueries.getAgentsByScenario(param(req, "scenarioId"));
  res.json({ success: true, data: agents });
}));

// Chat with an agent
router.post("/:agentId/chat", asyncHandler(async (req, res) => {
  const { scenario_id, message } = req.body;
  if (!scenario_id || !message) {
    throw new AppError(400, "scenario_id and message are required");
  }

  const agent = await agentQueries.getAgent(param(req, "agentId"));
  if (!agent) throw new AppError(404, "Agent not found");

  // Store user message
  await agentQueries.createAgentMessage({
    agent_id: agent.id,
    scenario_id,
    role: "user",
    content: message,
  });

  // Get chat history for context
  const history = await agentQueries.getAgentMessages(agent.id, scenario_id, 20);
  const historyFormatted = history.map((m) => ({ role: m.role, content: m.content }));

  try {
    const result = await geoengineClient.chatWithAgent({
      agent_id: agent.id,
      scenario_id,
      message,
      history: historyFormatted,
    });

    // Store assistant response
    await agentQueries.createAgentMessage({
      agent_id: agent.id,
      scenario_id,
      role: "assistant",
      content: result.response,
    });

    res.json({
      success: true,
      data: {
        agent_id: agent.id,
        agent_name: agent.name,
        response: result.response,
        in_character: true,
      },
    });
  } catch (err) {
    throw new AppError(502, "Failed to chat with agent");
  }
}));

// Get chat history
router.get("/:agentId/messages", asyncHandler(async (req, res) => {
  const { scenario_id } = req.query;
  if (!scenario_id) throw new AppError(400, "scenario_id query param required");

  const messages = await agentQueries.getAgentMessages(
    param(req, "agentId"),
    scenario_id as string
  );
  res.json({ success: true, data: messages });
}));

export default router;
