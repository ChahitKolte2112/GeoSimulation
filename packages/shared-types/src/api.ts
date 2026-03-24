import type { Scenario, SimulationEvent } from "./scenario.js";
import type { Agent } from "./agent.js";
import type { Report } from "./report.js";
import type { RegionTension } from "./region.js";

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  total: number;
  page: number;
  per_page: number;
}

export type ScenarioListResponse = PaginatedResponse<Scenario>;
export type ScenarioResponse = ApiResponse<Scenario>;
export type EventListResponse = ApiResponse<SimulationEvent[]>;
export type AgentListResponse = ApiResponse<Agent[]>;
export type ReportResponse = ApiResponse<Report>;
export type TensionResponse = ApiResponse<RegionTension[]>;

export interface HealthResponse {
  status: "ok" | "degraded" | "error";
  db: "connected" | "disconnected";
  redis: "connected" | "disconnected";
  version: string;
  uptime: number;
}

export interface RunSimulationRequest {
  num_turns?: number;
  speed?: "slow" | "normal" | "fast";
}

export interface StepSimulationRequest {
  count?: number;
}
