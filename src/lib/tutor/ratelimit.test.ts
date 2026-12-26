import { describe, expect, it } from "vitest";
import {
  evaluateByokAllowance,
  evaluateMemoryQuota,
  getQuotaLimits,
  hashClientKey,
  type CounterStore,
  type QuotaLimits,
} from "./ratelimit";

const limits: QuotaLimits = { perMinute: 3, perDay: 5, globalDaily: 100 };
const T0 = Date.UTC(2026, 11, 25, 10, 0, 0);

function fresh(): CounterStore {
  return new Map();
}

describe("evaluateMemoryQuota", () => {
  it("allows up to perMinute then blocks with Retry-After", () => {
    const store = fresh();
    expect(evaluateMemoryQuota(store, "ip-a", T0, limits).allowed).toBe(true);
    expect(evaluateMemoryQuota(store, "ip-a", T0 + 1000, limits).allowed).toBe(true);
    expect(evaluateMemoryQuota(store, "ip-a", T0 + 2000, limits).allowed).toBe(true);

    const blocked = evaluateMemoryQuota(store, "ip-a", T0 + 3000, limits);
    expect(blocked.allowed).toBe(false);
    if (blocked.allowed) return;
    expect(blocked.scope).toBe("minute");
    expect(blocked.retryAfterSec).toBeGreaterThan(0);
    expect(blocked.retryAfterSec).toBeLessThanOrEqual(60);
    expect(blocked.message).toContain("每分钟");
  });

  it("resets the minute window and blocks on the daily quota", () => {
    const store = fresh();
    for (let i = 0; i < 3; i++) {
      expect(evaluateMemoryQuota(store, "ip-a", T0 + i * 1000, limits).allowed).toBe(true);
    }
    // next minute: two more requests reach perDay (5)
    expect(evaluateMemoryQuota(store, "ip-a", T0 + 60_000, limits).allowed).toBe(true);
    expect(evaluateMemoryQuota(store, "ip-a", T0 + 61_000, limits).allowed).toBe(true);

    const blocked = evaluateMemoryQuota(store, "ip-a", T0 + 120_000, limits);
    expect(blocked.allowed).toBe(false);
    if (blocked.allowed) return;
    expect(blocked.scope).toBe("day");
    expect(blocked.message).toContain("今天");
  });

  it("tracks clients independently but shares the global budget", () => {
    const store = fresh();
    const tight: QuotaLimits = { perMinute: 10, perDay: 10, globalDaily: 2 };
    expect(evaluateMemoryQuota(store, "ip-a", T0, tight).allowed).toBe(true);
    expect(evaluateMemoryQuota(store, "ip-b", T0, tight).allowed).toBe(true);

    const blocked = evaluateMemoryQuota(store, "ip-c", T0, tight);
    expect(blocked.allowed).toBe(false);
    if (blocked.allowed) return;
    expect(blocked.scope).toBe("budget");
  });

  it("starts a new day with fresh counters", () => {
    const store = fresh();
    const nextDay = T0 + 24 * 60 * 60 * 1000;
    for (let i = 0; i < 5; i++) {
      evaluateMemoryQuota(store, "ip-a", T0 + i * 60_000, limits);
    }
    expect(evaluateMemoryQuota(store, "ip-a", nextDay, limits).allowed).toBe(true);
  });
});

describe("evaluateByokAllowance", () => {
  it("caps per minute and resets on the next minute", () => {
    const store = fresh();
    expect(evaluateByokAllowance(store, "ip-a", "chat", T0, 2).allowed).toBe(true);
    expect(evaluateByokAllowance(store, "ip-a", "chat", T0 + 1000, 2).allowed).toBe(true);
    const blocked = evaluateByokAllowance(store, "ip-a", "chat", T0 + 2000, 2);
    expect(blocked.allowed).toBe(false);
    if (blocked.allowed) return;
    expect(blocked.retryAfterSec).toBeGreaterThan(0);
    // next minute window is fresh
    expect(evaluateByokAllowance(store, "ip-a", "chat", T0 + 60_000, 2).allowed).toBe(true);
    // test scope has its own counter
    expect(evaluateByokAllowance(store, "ip-a", "test", T0 + 2000, 2).allowed).toBe(true);
  });
});

describe("getQuotaLimits", () => {
  it("uses defaults and honours env overrides", () => {
    expect(getQuotaLimits({} as NodeJS.ProcessEnv)).toEqual({
      perMinute: 10,
      perDay: 100,
      globalDaily: 800,
    });
    expect(
      getQuotaLimits({
        CHAT_RATE_LIMIT_PER_MIN: "5",
        CHAT_RATE_LIMIT_PER_DAY: "abc",
        CHAT_GLOBAL_DAILY_LIMIT: "0",
      } as unknown as NodeJS.ProcessEnv)
    ).toEqual({ perMinute: 5, perDay: 100, globalDaily: 800 });
  });
});

describe("hashClientKey", () => {
  it("hashes IPs deterministically without exposing the raw address", () => {
    const a = hashClientKey("203.0.113.7");
    const b = hashClientKey("203.0.113.7");
    expect(a).toBe(b);
    expect(a).toHaveLength(16);
    expect(a).not.toContain("203.0.113.7");
  });
});
