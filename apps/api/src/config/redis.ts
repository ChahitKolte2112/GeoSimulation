import Redis from "ioredis";
import { config } from "./index.js";

let redis: Redis | null = null;
let useMemoryFallback = false;
const memoryCache = new Map<string, { value: string; expiry?: number }>();

export function getRedis(): Redis | null {
  if (useMemoryFallback) return null;
  if (!redis) {
    redis = new Redis(config.REDIS_URL, {
      maxRetriesPerRequest: 3,
      retryStrategy(times) {
        if (times > 3) {
          console.warn("Redis unavailable, falling back to in-memory cache");
          useMemoryFallback = true;
          return null;
        }
        return Math.min(times * 200, 2000);
      },
      lazyConnect: true,
    });

    redis.on("error", (err) => {
      if (!useMemoryFallback) {
        console.warn("Redis error, falling back to in-memory cache:", err.message);
        useMemoryFallback = true;
      }
    });
  }
  return redis;
}

export async function testRedisConnection(): Promise<boolean> {
  if (useMemoryFallback) return false;
  try {
    const r = getRedis();
    if (!r) return false;
    await r.connect();
    await r.ping();
    return true;
  } catch {
    useMemoryFallback = true;
    return false;
  }
}

export async function cacheGet(key: string): Promise<string | null> {
  if (useMemoryFallback) {
    const entry = memoryCache.get(key);
    if (!entry) return null;
    if (entry.expiry && Date.now() > entry.expiry) {
      memoryCache.delete(key);
      return null;
    }
    return entry.value;
  }
  const r = getRedis();
  if (!r) return null;
  return r.get(key);
}

export async function cacheSet(key: string, value: string, ttlSeconds?: number): Promise<void> {
  if (useMemoryFallback) {
    memoryCache.set(key, {
      value,
      expiry: ttlSeconds ? Date.now() + ttlSeconds * 1000 : undefined,
    });
    return;
  }
  const r = getRedis();
  if (!r) return;
  if (ttlSeconds) {
    await r.setex(key, ttlSeconds, value);
  } else {
    await r.set(key, value);
  }
}

export async function closeRedis(): Promise<void> {
  if (redis) {
    await redis.quit();
    redis = null;
  }
}

export function isRedisAvailable(): boolean {
  return !useMemoryFallback;
}
