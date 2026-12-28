import type { Request } from "express";

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

export function rateLimit(
  key: string,
  limitPerWindow: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now > b.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limitPerWindow - 1, retryAfterSec: 0 };
  }
  if (b.count >= limitPerWindow) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.ceil((b.resetAt - now) / 1000),
    };
  }
  b.count += 1;
  if (buckets.size > 2000) {
    for (const [k, v] of buckets) {
      if (now > v.resetAt) buckets.delete(k);
    }
  }
  return { allowed: true, remaining: limitPerWindow - b.count, retryAfterSec: 0 };
}

export function clientKey(req: Request, scope: string): string {
  const forwarded = req.headers["x-forwarded-for"];
  const firstForwarded = Array.isArray(forwarded)
    ? forwarded[0]
    : typeof forwarded === "string"
      ? forwarded.split(",")[0]?.trim()
      : undefined;
  const realIp = req.headers["x-real-ip"];
  const ip =
    firstForwarded ||
    (typeof realIp === "string" ? realIp : undefined) ||
    req.ip ||
    "local";
  return `${scope}:${ip}`;
}

export const LIMITS = {
  ai: { limit: 12, windowMs: 60_000 },
  osm: { limit: 30, windowMs: 60_000 },
} as const;
