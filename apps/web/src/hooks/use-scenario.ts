"use client";

import useSWR from "swr";
import { swrFetcher } from "@/lib/api-client";
import type { ScenarioResponse, ScenarioListResponse } from "@geosim/shared-types";

export function useScenario(id?: string) {
  const { data, error, isLoading, mutate } = useSWR<ScenarioResponse>(
    id ? `/api/scenarios/${id}` : null,
    swrFetcher,
    { refreshInterval: 5000 }
  );

  return {
    scenario: data?.data,
    isLoading,
    error,
    mutate,
  };
}

export function useScenarios(page = 1) {
  const { data, error, isLoading, mutate } = useSWR<ScenarioListResponse>(
    `/api/scenarios?page=${page}`,
    swrFetcher,
    { refreshInterval: 10000 }
  );

  return {
    scenarios: data?.data ?? [],
    total: data?.total ?? 0,
    isLoading,
    error,
    mutate,
  };
}
