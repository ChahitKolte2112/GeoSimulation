"use client";

import useSWR from "swr";
import { swrFetcher } from "@/lib/api-client";
import type { AgentListResponse } from "@geosim/shared-types";

export function useAgents(scenarioId?: string) {
  const { data, error, isLoading, mutate } = useSWR<AgentListResponse>(
    scenarioId ? `/api/agents/${scenarioId}` : null,
    swrFetcher,
    { refreshInterval: 10000 }
  );

  return {
    agents: data?.data ?? [],
    isLoading,
    error,
    mutate,
  };
}
