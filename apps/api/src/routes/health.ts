import { Router } from "express";
import { testConnection } from "../config/database.js";
import { isRedisAvailable } from "../config/redis.js";

const router = Router();
const startTime = Date.now();

router.get("/health", async (_req, res) => {
  const dbConnected = await testConnection();

  res.json({
    status: dbConnected ? "ok" : "degraded",
    db: dbConnected ? "connected" : "disconnected",
    redis: isRedisAvailable() ? "connected" : "disconnected",
    version: "0.1.0",
    uptime: Math.floor((Date.now() - startTime) / 1000),
  });
});

export default router;
