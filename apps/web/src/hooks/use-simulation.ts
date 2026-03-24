"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useWebSocket } from "./use-websocket";
import { api } from "@/lib/api-client";
import type {
  SimulationEvent,
  RegionTension,
  WSServerMessage,
  EventListResponse,
} from "@geosim/shared-types";

interface UseSimulationOptions {
  scenarioId: string;
  enabled?: boolean;
}

export function useSimulation({ scenarioId, enabled = true }: UseSimulationOptions) {
  const [events, setEvents] = useState<SimulationEvent[]>([]);
  const [tensions, setTensions] = useState<RegionTension[]>([]);
  const [status, setStatus] = useState<string>("draft");
  const [currentTurn, setCurrentTurn] = useState(0);
  const lastTimestampRef = useRef<string>("");

  const handleWSMessage = useCallback((msg: WSServerMessage) => {
    switch (msg.type) {
      case "simulation_event":
        setEvents((prev) => [...prev, msg.data]);
        lastTimestampRef.current = msg.data.created_at;
        break;
      case "tension_update":
        setTensions(msg.data);
        break;
      case "simulation_status":
        setStatus(msg.data.status);
        setCurrentTurn(msg.data.current_turn);
        break;
      case "simulation_complete":
        setStatus("completed");
        setCurrentTurn(msg.data.total_turns);
        break;
      case "simulation_error":
        setStatus("failed");
        break;
    }
  }, []);

  const { connected } = useWebSocket({
    scenarioId,
    onEvent: handleWSMessage,
    enabled,
  });

  // Backfill missed events on reconnect
  useEffect(() => {
    if (connected && scenarioId && lastTimestampRef.current) {
      api.get<EventListResponse>(`/api/events/${scenarioId}`, {
        after: lastTimestampRef.current,
      }).then((res) => {
        if (res.data && res.data.length > 0) {
          setEvents((prev) => {
            const existingIds = new Set(prev.map((e) => e.id));
            const newEvents = res.data!.filter((e) => !existingIds.has(e.id));
            return [...prev, ...newEvents];
          });
        }
      }).catch(() => {
        // Backfill failed, continue with what we have
      });
    }
  }, [connected, scenarioId]);

  // Initial load of events
  useEffect(() => {
    if (scenarioId && enabled) {
      api.get<EventListResponse>(`/api/events/${scenarioId}`).then((res) => {
        if (res.data) {
          setEvents(res.data);
          const last = res.data[res.data.length - 1];
          if (last) lastTimestampRef.current = last.created_at;
        }
      }).catch(() => {});
    }
  }, [scenarioId, enabled]);

  return {
    events,
    tensions,
    status,
    currentTurn,
    connected,
  };
}
