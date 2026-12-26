import { getLLMConfig, MISSING_CONFIG_MESSAGES } from "@/lib/tutor/config";
import { LANGUAGE_DIRECTIVES, buildTutorSystemPrompt } from "@/lib/tutor/prompt";
import { CHAT_GUARD, validateChatRequest } from "@/lib/tutor/guard";
import { BYOK_RATE, consumeByokAllowance, consumeChatQuota } from "@/lib/tutor/ratelimit";
import { BYOK_HEADERS } from "@/lib/tutor/byok";
import {
  BYOK_UNREACHABLE_MESSAGE,
  describeByokUpstreamHttpError,
  resolveByokConfig,
} from "@/lib/tutor/byok-server";

export const maxDuration = 60;

const MAX_BODY_BYTES = 64 * 1024;

function jsonError(
  status: number,
  code: string,
  message: string,
  headers?: HeadersInit
): Response {
  return Response.json(
    { code, message },
    { status, headers: { "Cache-Control": "no-store", ...headers } }
  );
}

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

interface ActiveModel {
  baseUrl: string;
  model: string;
  apiKey: string;
  byok: boolean;
}

/** Visitor-supplied model credentials travel in dedicated headers, never in the body. */
function readByokHeaders(request: Request): { baseUrl: string; model: string; apiKey: string } | null {
  const baseUrl = request.headers.get(BYOK_HEADERS.baseUrl);
  const model = request.headers.get(BYOK_HEADERS.model);
  const apiKey = request.headers.get(BYOK_HEADERS.key);
  if (baseUrl === null && model === null) return null;
  return { baseUrl: baseUrl ?? "", model: model ?? "", apiKey: apiKey ?? "" };
}

/**
 * Streams an OpenAI-compatible chat completion response.
 * Uses the site's server-side model by default, or the visitor's own endpoint
 * when BYOK headers are present. Credentials are never logged or persisted.
 */
export async function POST(request: Request) {
  const declaredLength = Number(request.headers.get("content-length") ?? "");
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return jsonError(413, "payload_too_large", "请求体过大。");
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonError(400, "invalid_json", "请求体不是合法的 JSON。");
  }

  const parsed = validateChatRequest(raw);
  if (!parsed.ok) {
    return jsonError(400, parsed.code, parsed.message);
  }
  const { history, context, locale, mode } = parsed.value;

  let active: ActiveModel;
  const byokRaw = readByokHeaders(request);
  if (byokRaw) {
    const resolved = await resolveByokConfig(byokRaw);
    if (!resolved.ok) {
      return jsonError(resolved.status, resolved.code, resolved.message);
    }
    active = { ...resolved.value, byok: true };
  } else {
    const cfg = getLLMConfig();
    if (!cfg.ok) {
      return jsonError(503, "llm_not_configured", MISSING_CONFIG_MESSAGES[cfg.missing]);
    }
    active = { ...cfg.config, byok: false };
  }

  if (active.byok) {
    // The site's daily budget only protects the site's own key.
    const allowance = consumeByokAllowance(clientIp(request), "chat");
    if (!allowance.allowed) {
      return jsonError(
        429,
        "quota_minute",
        `提问太频繁了：每分钟最多 ${BYOK_RATE.chatPerMinute} 次，请在 ${allowance.retryAfterSec} 秒后再试。`,
        { "Retry-After": String(allowance.retryAfterSec) }
      );
    }
  } else {
    let quota;
    try {
      quota = await consumeChatQuota(clientIp(request));
    } catch (err) {
      console.error(
        "[chat] quota check failed:",
        err instanceof Error ? err.message : "unknown error"
      );
      return jsonError(503, "service_unavailable", "AI 服务暂时不可用，请稍后再试。");
    }
    if (!quota.allowed) {
      return jsonError(429, `quota_${quota.scope}`, quota.message, {
        "Retry-After": String(quota.retryAfterSec),
      });
    }
  }

  const systemPrompt = buildTutorSystemPrompt(
    context,
    mode,
    locale ? LANGUAGE_DIRECTIVES[locale] : undefined
  );

  const payload = {
    model: active.model,
    stream: true,
    messages: [{ role: "system" as const, content: systemPrompt }, ...history],
    temperature: 0.6,
    max_tokens: CHAT_GUARD.maxOutputTokens,
  };

  let upstream: Response;
  try {
    const upstreamHeaders: Record<string, string> = { "Content-Type": "application/json" };
    if (active.apiKey) upstreamHeaders.Authorization = `Bearer ${active.apiKey}`;
    upstream = await fetch(`${active.baseUrl}/chat/completions`, {
      method: "POST",
      headers: upstreamHeaders,
      body: JSON.stringify(payload),
      signal: request.signal,
      cache: "no-store",
    });
  } catch (err) {
    // Log only the error class/name server-side; never echo baseUrl or detail.
    console.error(
      "[chat] upstream unreachable:",
      err instanceof Error ? err.name : "unknown"
    );
    return jsonError(
      502,
      "upstream_unreachable",
      active.byok ? BYOK_UNREACHABLE_MESSAGE : "AI 服务暂时无法连接，请稍后再试。"
    );
  }

  if (!upstream.ok || !upstream.body) {
    console.error("[chat] upstream error status:", upstream.status);
    if (active.byok) {
      const info = describeByokUpstreamHttpError(upstream.status);
      return jsonError(info.status, info.code, info.message);
    }
    if (upstream.status === 401 || upstream.status === 403) {
      return jsonError(
        502,
        "upstream_auth_failed",
        "AI 服务鉴权失败，请稍后再试或联系站点维护者。"
      );
    }
    if (upstream.status === 429) {
      return jsonError(503, "upstream_rate_limited", "AI 服务当前繁忙，请稍后再试。");
    }
    return jsonError(502, "upstream_error", "AI 服务返回错误，请稍后再试。");
  }

  // Parse OpenAI-style SSE, re-emit plain text delta chunks.
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const upstreamBody = upstream.body;

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = upstreamBody.getReader();
      let buffer = "";
      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith("data:")) continue;
            const data = trimmed.slice(5).trim();
            if (data === "[DONE]") {
              controller.close();
              return;
            }
            try {
              const parsedChunk = JSON.parse(data);
              const delta: string | undefined =
                parsedChunk?.choices?.[0]?.delta?.content ??
                parsedChunk?.choices?.[0]?.message?.content;
              if (delta) controller.enqueue(encoder.encode(delta));
            } catch {
              // skip malformed chunk
            }
          }
        }
        controller.close();
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          controller.close();
          return;
        }
        controller.error(err);
      }
    },
    cancel() {
      upstreamBody.cancel().catch(() => {});
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
