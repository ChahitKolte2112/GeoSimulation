export type AgentArchetype =
  | "hegemon"
  | "rising_power"
  | "revisionist"
  | "middle_power"
  | "rogue_state"
  | "bloc";

export interface Agent {
  id: string;
  scenario_id: string;
  name: string;
  country_code: string;
  archetype: AgentArchetype;
  persona: string;
  priorities: string[];
  tension_level: number;
  memory_count: number;
  created_at: string;
}

export interface AgentMessage {
  id: string;
  agent_id: string;
  scenario_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  created_at: string;
}

export interface AgentChatRequest {
  agent_id: string;
  scenario_id: string;
  message: string;
}

export interface AgentChatResponse {
  agent_id: string;
  agent_name: string;
  response: string;
  in_character: boolean;
}

export interface AgentAction {
  agent_id: string;
  agent_name: string;
  action_type: string;
  description: string;
  severity: "low" | "medium" | "high" | "critical";
  target_region: string;
  tension_delta: number;
  reasoning: string;
}
