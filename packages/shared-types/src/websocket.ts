import type { SimulationEvent } from "./scenario.js";
import type { RegionTension } from "./region.js";

export type WSClientMessage =
  | { type: "join_scenario"; scenario_id: string }
  | { type: "leave_scenario"; scenario_id: string }
  | { type: "ping" };

export type WSServerMessage =
  | { type: "simulation_event"; data: SimulationEvent }
  | { type: "tension_update"; data: RegionTension[] }
  | { type: "simulation_status"; data: { scenario_id: string; status: string; current_turn: number } }
  | { type: "simulation_complete"; data: { scenario_id: string; total_turns: number } }
  | { type: "simulation_error"; data: { scenario_id: string; error: string } }
  | { type: "agent_message"; data: { agent_id: string; agent_name: string; message: string } }
  | { type: "joined"; data: { scenario_id: string } }
  | { type: "pong" }
  | { type: "error"; data: { message: string } };
