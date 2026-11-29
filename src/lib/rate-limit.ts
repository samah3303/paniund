/**
 * IP-based and user-based rate limiter with in-memory LRU cache
 * and optional Upstash Redis REST backend when env vars are configured.
 */

export interface RateLimitConfig {
  limit: number;
  windowMs: number;
  prefix?: string;
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
}

export const RATE_LIMIT_PRESETS = {
  auth: { limit: 10, windowMs: 15 * 60 * 1000, prefix: "auth" },
  ai: { limit: 20, windowMs: 60 * 1000, prefix: "ai" },
  upload: { limit: 10, windowMs: 60 * 1000, prefix: "upload" },
  api: { limit: 60, windowMs: 60 * 1000, prefix: "api" },
} as const satisfies Record<string, RateLimitConfig>;

export type RateLimitPreset = keyof typeof RATE_LIMIT_PRESETS;

interface MemoryBucket {
  count: number;
  resetAt: number;
}

const MAX_LRU_ENTRIES = 10_000;
const memoryStore = new Map<string, MemoryBucket>();

function pruneAndGetBucket(key: string, windowMs: number, now: number): MemoryBucket {
  const existing = memoryStore.get(key);
  if (existing) {
    // Refresh LRU position
    memoryStore.delete(key);
    if (existing.resetAt > now) {
      memoryStore.set(key, existing);
      return existing;
    }
  }

  // Evict oldest entries if at capacity
  if (memoryStore.size >= MAX_LRU_ENTRIES) {
    const oldestKey = memoryStore.keys().next().value;
    if (oldestKey !== undefined) {
      memoryStore.delete(oldestKey);
    }
  }

  const fresh: MemoryBucket = { count: 0, resetAt: now + windowMs };
  memoryStore.set(key, fresh);
  return fresh;
}

function rateLimitInMemory(key: string, config: RateLimitConfig): RateLimitResult {
  const now = Date.now();
  const bucket = pruneAndGetBucket(key, config.windowMs, now);
  bucket.count += 1;

  const success = bucket.count <= config.limit;
  const remaining = Math.max(0, config.limit - bucket.count);
  const retryAfterSeconds = success
    ? 0
    : Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));

  return {
    success,
    limit: config.limit,
    remaining,
    resetAt: bucket.resetAt,
    retryAfterSeconds,
  };
}

async function rateLimitUpstash(
  key: string,
  config: RateLimitConfig
): Promise<RateLimitResult | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  try {
    const windowSeconds = Math.max(1, Math.ceil(config.windowMs / 1000));
    const response = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", key],
        ["EXPIRE", key, windowSeconds, "NX"],
        ["PTTL", key],
      ]),
      signal: AbortSignal.timeout(2000),
    });

    if (!response.ok) return null;

    const results = (await response.json()) as Array<{ result?: number }>;
    const count = Number(results?.[0]?.result ?? 1);
    const pttl = Number(results?.[2]?.result ?? config.windowMs);
    const ttlMs = pttl > 0 ? pttl : config.windowMs;
    const resetAt = Date.now() + ttlMs;
    const success = count <= config.limit;

    return {
      success,
      limit: config.limit,
      remaining: Math.max(0, config.limit - count),
      resetAt,
      retryAfterSeconds: success ? 0 : Math.max(1, Math.ceil(ttlMs / 1000)),
    };
  } catch {
    return null;
  }
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const firstIp = forwarded.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;
  return "unknown";
}

export async function rateLimit(
  identifier: string,
  config: RateLimitConfig
): Promise<RateLimitResult> {
  const prefix = config.prefix ?? "rl";
  const key = `${prefix}:${identifier}`;

  const upstashResult = await rateLimitUpstash(key, config);
  if (upstashResult) return upstashResult;

  return rateLimitInMemory(key, config);
}

export async function checkRateLimit(
  request: Request,
  options: {
    userId?: string | null;
    preset?: RateLimitPreset;
    config?: RateLimitConfig;
    keyPrefix?: string;
  } = {}
): Promise<RateLimitResult> {
  const baseConfig: RateLimitConfig =
    options.config ?? RATE_LIMIT_PRESETS[options.preset ?? "api"];
  const config: RateLimitConfig = options.keyPrefix
    ? { ...baseConfig, prefix: options.keyPrefix }
    : baseConfig;

  const identifier = options.userId
    ? `user:${options.userId}`
    : `ip:${getClientIp(request)}`;

  return rateLimit(identifier, config);
}

export function rateLimitHeaders(result: RateLimitResult): Record<string, string> {
  const headers: Record<string, string> = {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(Math.ceil(result.resetAt / 1000)),
  };

  if (!result.success) {
    headers["Retry-After"] = String(result.retryAfterSeconds);
  }

  return headers;
}
