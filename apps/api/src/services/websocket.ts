import { WebSocketServer, WebSocket } from "ws";
import type { Server } from "http";
import type { WSClientMessage, WSServerMessage } from "@geosim/shared-types";

interface ConnectedClient {
  ws: WebSocket;
  scenarios: Set<string>;
  lastPing: number;
}

const clients = new Map<WebSocket, ConnectedClient>();
const scenarioRooms = new Map<string, Set<WebSocket>>();

let wss: WebSocketServer | null = null;

export function initWebSocket(server: Server): WebSocketServer {
  wss = new WebSocketServer({ server, path: "/ws" });

  wss.on("connection", (ws) => {
    const client: ConnectedClient = {
      ws,
      scenarios: new Set(),
      lastPing: Date.now(),
    };
    clients.set(ws, client);

    ws.on("message", (raw) => {
      try {
        const msg = JSON.parse(raw.toString()) as WSClientMessage;
        handleClientMessage(ws, client, msg);
      } catch {
        sendToClient(ws, { type: "error", data: { message: "Invalid message format" } });
      }
    });

    ws.on("close", () => {
      // Remove from all rooms
      for (const scenarioId of client.scenarios) {
        const room = scenarioRooms.get(scenarioId);
        if (room) {
          room.delete(ws);
          if (room.size === 0) scenarioRooms.delete(scenarioId);
        }
      }
      clients.delete(ws);
    });

    ws.on("pong", () => {
      client.lastPing = Date.now();
    });
  });

  // Heartbeat: ping all clients every 30s, kill stale ones
  const heartbeat = setInterval(() => {
    const now = Date.now();
    for (const [ws, client] of clients) {
      if (now - client.lastPing > 60000) {
        ws.terminate();
        clients.delete(ws);
        continue;
      }
      ws.ping();
    }
  }, 30000);

  wss.on("close", () => clearInterval(heartbeat));

  console.log("WebSocket server initialized on /ws");
  return wss;
}

function handleClientMessage(ws: WebSocket, client: ConnectedClient, msg: WSClientMessage) {
  switch (msg.type) {
    case "join_scenario": {
      client.scenarios.add(msg.scenario_id);
      if (!scenarioRooms.has(msg.scenario_id)) {
        scenarioRooms.set(msg.scenario_id, new Set());
      }
      scenarioRooms.get(msg.scenario_id)!.add(ws);
      sendToClient(ws, { type: "joined", data: { scenario_id: msg.scenario_id } });
      break;
    }
    case "leave_scenario": {
      client.scenarios.delete(msg.scenario_id);
      const room = scenarioRooms.get(msg.scenario_id);
      if (room) {
        room.delete(ws);
        if (room.size === 0) scenarioRooms.delete(msg.scenario_id);
      }
      break;
    }
    case "ping": {
      sendToClient(ws, { type: "pong" });
      break;
    }
  }
}

function sendToClient(ws: WebSocket, msg: WSServerMessage) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(msg));
  }
}

export function broadcastToScenario(scenarioId: string, msg: WSServerMessage) {
  const room = scenarioRooms.get(scenarioId);
  if (!room) return;

  const payload = JSON.stringify(msg);
  for (const ws of room) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(payload);
    }
  }
}

export function getConnectedCount(scenarioId?: string): number {
  if (scenarioId) {
    return scenarioRooms.get(scenarioId)?.size ?? 0;
  }
  return clients.size;
}
