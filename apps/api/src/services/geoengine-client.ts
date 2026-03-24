import axios, { type AxiosInstance } from "axios";
import { config } from "../config/index.js";

let client: AxiosInstance | null = null;

function getClient(): AxiosInstance {
  if (!client) {
    client = axios.create({
      baseURL: config.GEOENGINE_URL,
      timeout: 120000, // 2min timeout for long simulations
      headers: { "Content-Type": "application/json" },
    });
  }
  return client;
}

export interface StartSimulationParams {
  scenario_id: string;
  seed_text: string;
  max_turns: number;
  callback_url: string;
}

export interface StepSimulationParams {
  scenario_id: string;
  count?: number;
  callback_url: string;
}

export interface InjectEventParams {
  scenario_id: string;
  event_text: string;
  target_agents?: string[];
  callback_url: string;
}

export interface ChatWithAgentParams {
  agent_id: string;
  scenario_id: string;
  message: string;
  history?: Array<{ role: string; content: string }>;
}

export const geoengineClient = {
  async health(): Promise<{ status: string }> {
    const { data } = await getClient().get("/health");
    return data;
  },

  async startSimulation(params: StartSimulationParams): Promise<{ status: string; agents: unknown[] }> {
    const { data } = await getClient().post("/simulate/start", params);
    return data;
  },

  async stepSimulation(params: StepSimulationParams): Promise<{ status: string; events: unknown[] }> {
    const { data } = await getClient().post(`/simulate/step/${params.scenario_id}`, {
      count: params.count ?? 1,
      callback_url: params.callback_url,
    });
    return data;
  },

  async runSimulation(scenarioId: string, numTurns: number, callbackUrl: string): Promise<{ status: string }> {
    const { data } = await getClient().post(`/simulate/run/${scenarioId}`, {
      num_turns: numTurns,
      callback_url: callbackUrl,
    });
    return data;
  },

  async injectEvent(params: InjectEventParams): Promise<{ status: string }> {
    const { data } = await getClient().post("/simulate/inject", params);
    return data;
  },

  async getSimulationStatus(scenarioId: string): Promise<{ status: string; current_turn: number }> {
    const { data } = await getClient().get(`/simulate/status/${scenarioId}`);
    return data;
  },

  async chatWithAgent(params: ChatWithAgentParams): Promise<{ response: string; agent_name: string }> {
    const { data } = await getClient().post("/agents/chat", params);
    return data;
  },

  async getAgents(scenarioId: string): Promise<unknown[]> {
    const { data } = await getClient().get(`/agents/${scenarioId}`);
    return data.agents;
  },

  async generateReport(scenarioId: string): Promise<unknown> {
    const { data } = await getClient().post("/reports/generate", { scenario_id: scenarioId });
    return data;
  },
};
