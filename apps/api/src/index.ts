import express from "express";
import cors from "cors";
import helmet from "helmet";
import { createServer } from "http";
import { config } from "./config/index.js";
import { testConnection } from "./config/database.js";
import { testRedisConnection } from "./config/redis.js";
import { initWebSocket } from "./services/websocket.js";
import { authMiddleware } from "./middleware/auth.js";
import { errorHandler } from "./middleware/error-handler.js";
import { apiLimiter } from "./middleware/rate-limit.js";

import healthRouter from "./routes/health.js";
import scenariosRouter from "./routes/scenarios.js";
import agentsRouter from "./routes/agents.js";
import reportsRouter from "./routes/reports.js";
import eventsRouter from "./routes/events.js";
import regionsRouter from "./routes/regions.js";

const app = express();
const server = createServer(app);

// Middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: config.CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: "10mb" }));

// Health check (no auth)
app.use("/", healthRouter);

// API routes (with auth)
app.use("/api/scenarios", authMiddleware, apiLimiter, scenariosRouter);
app.use("/api/agents", authMiddleware, apiLimiter, agentsRouter);
app.use("/api/reports", authMiddleware, apiLimiter, reportsRouter);
app.use("/api/events", eventsRouter); // No auth for webhook
app.use("/api/regions", authMiddleware, apiLimiter, regionsRouter);

// Error handler
app.use(errorHandler);

// Initialize WebSocket
initWebSocket(server);

// Start server
async function start() {
  console.log("Starting GeoSim API...");

  // Test database connection
  const dbOk = await testConnection();
  if (dbOk) {
    console.log("Database: connected");
  } else {
    console.warn("Database: not connected (some features will be unavailable)");
  }

  // Test Redis connection
  const redisOk = await testRedisConnection();
  if (redisOk) {
    console.log("Redis: connected");
  } else {
    console.warn("Redis: not available (using in-memory fallback)");
  }

  server.listen(config.API_PORT, () => {
    console.log(`GeoSim API running on http://localhost:${config.API_PORT}`);
    console.log(`WebSocket available at ws://localhost:${config.API_PORT}/ws`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

export default app;
