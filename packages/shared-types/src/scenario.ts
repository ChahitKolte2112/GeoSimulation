export type ScenarioStatus = "draft" | "running" | "paused" | "completed" | "failed";

export interface Scenario {
  id: string;
  title: string;
  description: string;
  seed_text: string;
  status: ScenarioStatus;
  current_turn: number;
  max_turns: number;
  created_by: string;
  created_at: string;
  updated_at: string;
  metadata: Record<string, unknown>;
}

export interface CreateScenarioRequest {
  title: string;
  description?: string;
  seed_text: string;
  max_turns?: number;
}

export interface UpdateScenarioRequest {
  title?: string;
  description?: string;
  seed_text?: string;
  max_turns?: number;
  status?: ScenarioStatus;
}

export interface SimulationEvent {
  id: string;
  scenario_id: string;
  turn_number: number;
  agent_id: string;
  agent_name: string;
  event_type: SimulationEventType;
  title: string;
  description: string;
  severity: Severity;
  target_region: string;
  tension_delta: number;
  metadata: Record<string, unknown>;
  created_at: string;
}

export type SimulationEventType =
  | "diplomatic"
  | "military"
  | "economic"
  | "intelligence"
  | "humanitarian"
  | "cyber"
  | "trade"
  | "alliance"
  | "sanction"
  | "negotiation";

export type Severity = "low" | "medium" | "high" | "critical";

export interface InjectEventRequest {
  scenario_id: string;
  event_text: string;
  target_agents?: string[];
}
