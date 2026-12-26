import { createHash } from "node:crypto";

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;

export interface QuotaLimits {
  /** requests per client IP per minute */
  perMinute: number;
  /** requests per client IP per UTC day */
  perDay: number;
  /** total requests across all visitors per UTC day (budget circuit breaker) */
  globalDaily: number;
}

export type QuotaFailureScope = "minute" | "day" | "budget";

export type QuotaDecision =
  | { allowed: true }
  | {
      allowed: false;
      scope: QuotaFailureScope;
      retryAfterSec: number;
      message: string;
    };

function readPositiveInt(value: string | undefined, fallback: number): number {
  const n = Number.parseInt(value ?? "", 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function getQuotaLimits(env: NodeJS.ProcessEnv = process.env): QuotaLimits {
  return {
    perMinute: readPositiveInt(env.CHAT_RATE_LIMIT_PER_MIN, 10),
    perDay: readPositiveInt(env.CHAT_RATE_LIMIT_PER_DAY, 100),
    globalDaily: readPositiveInt(env.CHAT_GLOBAL_DAILY_LIMIT, 800),
  };
}

interface Counter {
  count: number;
  expiresAt: number;
}

export type CounterStore = Map<string, Counter>;

const MAX_STORE_ENTRIES = 5000;

function pruneExpired(store: CounterStore, now: number): void {
  for (const [key, entry] of store) {
    if (entry.expiresAt <= now) store.delete(key);
  }
  // Hard cap so a flood of unique IPs cannot grow the map without bound.
  if (store.size > MAX_STORE_ENTRIES) {
    const overflow = store.size - MAX_STORE_ENTRIES;
    let removed = 0;
    for (const key of store.keys()) {
      store.delete(key);
      if (++removed >= overflow) break;
    }
  }
}

function bump(store: CounterStore, key: string, now: number, windowMs: number): number {
  const entry = store.get(key);
  if (!entry || entry.expiresAt <= now) {
    store.set(key, { count: 1, expiresAt: now + windowMs });
    if (store.size > MAX_STORE_ENTRIES) pruneExpired(store, now);
    return 1;
  }
  entry.count += 1;
  return entry.count;
}

function dayKey(now: number): string {
  return new Date(now).toISOString().slice(0, 10);
}

function secondsUntilNextMinute(now: number): number {
  return Math.max(1, Math.ceil(((Math.floor(now / MINUTE_MS) + 1) * MINUTE_MS - now) / 1000));
}

function secondsUntilNextDay(now: number): number {
  return Math.max(1, Math.ceil(((Math.floor(now / DAY_MS) + 1) * DAY_MS - now) / 1000));
}

function deny(scope: QuotaFailureScope, retryAfterSec: number, limit: number): QuotaDecision {
  const message =
    scope === "minute"
      ? `提问太频繁了：每分钟最多 ${limit} 次，请在 ${retryAfterSec} 秒后再试。`
      : scope === "day"
        ? `今天的提问次数已用完（每个访客每天 ${limit} 次），欢迎明天再来。`
        : "AI Tutor 今日服务额度已用完，请明天再试。";
  return { allowed: false, scope, retryAfterSec, message };
}

/** Pure in-memory limiter — used as fallback and as the unit-test target. */
export function evaluateMemoryQuota(
  store: CounterStore,
  clientKey: string,
  now: number,
  limits: QuotaLimits
): QuotaDecision {
  const minuteKey = `m:${clientKey}:${Math.floor(now / MINUTE_MS)}`;
  const perMinute = bump(store, minuteKey, now, MINUTE_MS);
  if (perMinute > limits.perMinute) {
    return deny("minute", secondsUntilNextMinute(now), limits.perMinute);
  }

  const today = dayKey(now);
  const perDay = bump(store, `d:${clientKey}:${today}`, now, DAY_MS);
  if (perDay > limits.perDay) {
    return deny("day", secondsUntilNextDay(now), limits.perDay);
  }

  const globalCount = bump(store, `g:${today}`, now, DAY_MS);
  if (globalCount > limits.globalDaily) {
    return deny("budget", secondsUntilNextDay(now), limits.globalDaily);
  }

  return { allowed: true };
}

const GLOBAL_STORE_KEY = "__vmlChatQuotaStore";

function getMemoryStore(): CounterStore {
  const holder = globalThis as unknown as Record<string, CounterStore | undefined>;
  if (!holder[GLOBAL_STORE_KEY]) holder[GLOBAL_STORE_KEY] = new Map();
  return holder[GLOBAL_STORE_KEY];
}

/** Never store raw IPs in a shared store. */
export function hashClientKey(ip: string): string {
  return createHash("sha256").update(ip).digest("hex").slice(0, 16);
}

async function upstashIncr(
  url: string,
  token: string,
  key: string,
  ttlSec: number
): Promise<number> {
  const res = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      ["INCR", key],
      ["EXPIRE", key, ttlSec],
    ]),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Upstash responded ${res.status}`);
  const data = (await res.json()) as { result?: unknown }[];
  const count = Number(data?.[0]?.result);
  if (!Number.isFinite(count)) throw new Error("Unexpected Upstash response");
  return count;
}

async function evaluateUpstashQuota(
  url: string,
  token: string,
  clientKey: string,
  now: number,
  limits: QuotaLimits
): Promise<QuotaDecision> {
  const minuteKey = `vml:chat:m:${clientKey}:${Math.floor(now / MINUTE_MS)}`;
  const perMinute = await upstashIncr(url, token, minuteKey, 120);
  if (perMinute > limits.perMinute) {
    return deny("minute", secondsUntilNextMinute(now), limits.perMinute);
  }

  const today = dayKey(now);
  const perDay = await upstashIncr(url, token, `vml:chat:d:${clientKey}:${today}`, 172800);
  if (perDay > limits.perDay) {
    return deny("day", secondsUntilNextDay(now), limits.perDay);
  }

  const globalCount = await upstashIncr(url, token, `vml:chat:g:${today}`, 172800);
  if (globalCount > limits.globalDaily) {
    return deny("budget", secondsUntilNextDay(now), limits.globalDaily);
  }

  return { allowed: true };
}

/**
 * Consume one unit of chat quota for this client IP.
 * Uses Upstash Redis REST when configured (shared across serverless instances);
 * otherwise falls back to a per-instance in-memory window.
 */
/** Anti-abuse limits for requests that use a visitor's own model credentials. */
export const BYOK_RATE = { chatPerMinute: 10, testPerMinute: 12 } as const;

export type ByokScope = "chat" | "test";

export type AllowanceDecision =
  | { allowed: true }
  | { allowed: false; retryAfterSec: number };

/** Pure per-minute window for BYOK relay/test traffic (no site budget involved). */
export function evaluateByokAllowance(
  store: CounterStore,
  clientKey: string,
  scope: ByokScope,
  now: number,
  limit: number
): AllowanceDecision {
  const count = bump(store, `b:${scope}:${clientKey}:${Math.floor(now / MINUTE_MS)}`, now, MINUTE_MS);
  if (count > limit) return { allowed: false, retryAfterSec: secondsUntilNextMinute(now) };
  return { allowed: true };
}

/** BYOK requests never touch the site's daily budget; only the per-IP minute cap applies. */
export function consumeByokAllowance(
  ip: string,
  scope: ByokScope,
  now = Date.now()
): AllowanceDecision {
  const clientKey = hashClientKey(ip || "unknown");
  const limit = scope === "test" ? BYOK_RATE.testPerMinute : BYOK_RATE.chatPerMinute;
  return evaluateByokAllowance(getMemoryStore(), clientKey, scope, now, limit);
}

export async function consumeChatQuota(
  ip: string,
  now = Date.now(),
  limits: QuotaLimits = getQuotaLimits()
): Promise<QuotaDecision> {
  const clientKey = hashClientKey(ip || "unknown");
  const url = (process.env.UPSTASH_REDIS_REST_URL ?? "").trim().replace(/\/+$/, "");
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN ?? "").trim();

  if (url && token) {
    try {
      return await evaluateUpstashQuota(url, token, clientKey, now, limits);
    } catch (err) {
      console.warn(
        "[chat] Upstash unavailable, falling back to memory limiter:",
        err instanceof Error ? err.message : "unknown error"
      );
    }
  }
  return evaluateMemoryQuota(getMemoryStore(), clientKey, now, limits);
}
