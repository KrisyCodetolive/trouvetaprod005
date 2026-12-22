import Redis from "ioredis";

const globalForRedis = globalThis as unknown as { redis?: Redis };
const defaultUrl = process.env.NODE_ENV === "production" ? "redis://redis:6379" : "redis://127.0.0.1:6390";
export const redis =
  globalForRedis.redis ??
  new Redis(process.env.REDIS_URL || defaultUrl, {
    lazyConnect: true,
    maxRetriesPerRequest: 2,
    username: process.env.REDIS_USERNAME || undefined,
    password: process.env.REDIS_PASSWORD || undefined,
  });
if (process.env.NODE_ENV !== "production") globalForRedis.redis = redis;
