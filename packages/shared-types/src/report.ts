export interface Report {
  id: string;
  scenario_id: string;
  title: string;
  executive_summary: string;
  risk_metrics: RiskMetric[];
  timeline: TimelineEntry[];
  agent_analysis: AgentAnalysis[];
  recommendations: string[];
  overall_risk_score: number;
  generated_at: string;
  metadata: Record<string, unknown>;
}

export interface RiskMetric {
  category: string;
  score: number;
  trend: "rising" | "stable" | "declining";
  description: string;
}

export interface TimelineEntry {
  turn: number;
  key_events: string[];
  tension_snapshot: Record<string, number>;
}

export interface AgentAnalysis {
  agent_name: string;
  country_code: string;
  behavior_summary: string;
  action_count: number;
  avg_severity: number;
  key_actions: string[];
}

export interface GenerateReportRequest {
  scenario_id: string;
}
