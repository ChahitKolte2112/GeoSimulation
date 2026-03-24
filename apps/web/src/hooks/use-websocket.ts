"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import type { WSServerMessage, WSClientMessage } from "@geosim/shared-types";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:4000/ws";
const MAX_RECONNECT_DELAY = 30000;

interface UseWebSocketOptions {
  scenarioId?: string;
  onEvent?: (msg: WSServerMessage) => void;
  enabled?: boolean;
}

export function useWebSocket({ scenarioId, onEvent, enabled = true }: UseWebSocketOptions) {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttempt = useRef(0);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [connected, setConnected] = useState(false);

  const send = useCallback((msg: WSClientMessage) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(msg));
    }
  }, []);

  const connect = useCallback(() => {
    if (!enabled) return;

    try {
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        setConnected(true);
        reconnectAttempt.current = 0;

        // Join scenario room if specified
        if (scenarioId) {
          send({ type: "join_scenario", scenario_id: scenarioId });
        }

        // Start ping interval
        const pingInterval = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            send({ type: "ping" });
          }
        }, 25000);

        ws.addEventListener("close", () => clearInterval(pingInterval));
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data) as WSServerMessage;
          onEvent?.(msg);
        } catch {
          // Invalid message, ignore
        }
      };

      ws.onclose = () => {
        setConnected(false);
        wsRef.current = null;

        // Exponential backoff reconnect: 1s, 2s, 4s, 8s, ... max 30s
        const delay = Math.min(1000 * 2 ** reconnectAttempt.current, MAX_RECONNECT_DELAY);
        reconnectAttempt.current++;
        reconnectTimer.current = setTimeout(connect, delay);
      };

      ws.onerror = () => {
        ws.close();
      };
    } catch {
      // Connection failed, will retry via onclose
    }
  }, [enabled, scenarioId, send, onEvent]);

  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [connect]);

  // Rejoin room when scenarioId changes
  useEffect(() => {
    if (connected && scenarioId) {
      send({ type: "join_scenario", scenario_id: scenarioId });
    }
  }, [connected, scenarioId, send]);

  return { connected, send };
}
