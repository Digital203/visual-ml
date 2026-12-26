import {
  BYOK_TIMEOUT_MESSAGE,
  BYOK_UNREACHABLE_MESSAGE,
  describeByokUpstreamHttpError,
  resolveByokConfig,
} from "@/lib/tutor/byok-server";
import { consumeByokAllowance } from "@/lib/tutor/ratelimit";

export const maxDuration = 30;

const MAX_BODY_BYTES = 8 * 1024;
const PROBE_TIMEOUT_MS = 12_000;
const NO_STORE = { "Cache-Control": "no-store" };

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function fail(status: number, code: string, message: string, headers?: HeadersInit): Response {
  return Response.json(
    { ok: false, code, message },
    { status, headers: { ...NO_STORE, ...headers } }
  );
}

/** Reachability probe for a visitor-supplied endpoint. No secrets are logged or echoed. */
export async function POST(request: Request) {
  const declaredLength = Number(request.headers.get("content-length") ?? "");
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return fail(413, "payload_too_large", "请求体过大。");
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return fail(400, "invalid_json", "请求体不是合法的 JSON。");
  }

  const resolved = await resolveByokConfig(raw);
  if (!resolved.ok) {
    return fail(resolved.status, resolved.code, resolved.message);
  }

  const allowance = consumeByokAllowance(clientIp(request), "test");
  if (!allowance.allowed) {
    return fail(
      429,
      "quota_minute",
      `测试太频繁了：每分钟最多测 12 次，请在 ${allowance.retryAfterSec} 秒后再试。`,
      { "Retry-After": String(allowance.retryAfterSec) }
    );
  }

  const { baseUrl, model, apiKey } = resolved.value;
  const startedAt = Date.now();
  let upstream: Response;
  try {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
    upstream = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model,
        stream: false,
        messages: [{ role: "user", content: "ping" }],
        max_tokens: 1,
        temperature: 0,
      }),
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (err) {
    const name = err instanceof Error ? err.name : "";
    if (name === "TimeoutError" || name === "AbortError") {
      return Response.json(
        { ok: false, code: "timeout", message: BYOK_TIMEOUT_MESSAGE },
        { headers: NO_STORE }
      );
    }
    return Response.json(
      { ok: false, code: "unreachable", message: BYOK_UNREACHABLE_MESSAGE },
      { headers: NO_STORE }
    );
  }

  if (!upstream.ok) {
    const info = describeByokUpstreamHttpError(upstream.status);
    return Response.json(
      { ok: false, code: info.code, message: info.message },
      { headers: NO_STORE }
    );
  }

  try {
    const data = (await upstream.json()) as { choices?: unknown };
    if (!data || !Array.isArray(data.choices)) {
      return Response.json(
        {
          ok: false,
          code: "bad_response",
          message: "返回内容不是 OpenAI 兼容格式：请确认 Base URL 以 /v1 结尾。",
        },
        { headers: NO_STORE }
      );
    }
  } catch {
    return Response.json(
      {
        ok: false,
        code: "bad_response",
        message: "返回内容不是合法的 JSON：请确认你填的是 OpenAI 兼容接口。",
      },
      { headers: NO_STORE }
    );
  }

  return Response.json(
    { ok: true, latencyMs: Date.now() - startedAt, model },
    { headers: NO_STORE }
  );
}
