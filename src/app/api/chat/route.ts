import { getLLMConfig, MISSING_CONFIG_MESSAGES } from "@/lib/tutor/config";
import { LANGUAGE_DIRECTIVES, buildTutorSystemPrompt } from "@/lib/tutor/prompt";
import { CHAT_GUARD, validateChatRequest } from "@/lib/tutor/guard";
import { consumeChatQuota } from "@/lib/tutor/ratelimit";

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

/**
 * Streams an OpenAI-compatible chat completion response.
 * The API key never leaves the server; every request is validated and
 * rate-limited before it can consume upstream tokens.
 */
export async function POST(request: Request) {
  const cfg = getLLMConfig();
  if (!cfg.ok) {
    return jsonError(503, "llm_not_configured", MISSING_CONFIG_MESSAGES[cfg.missing]);
  }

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

  const systemPrompt = buildTutorSystemPrompt(
    context,
    mode,
    locale ? LANGUAGE_DIRECTIVES[locale] : undefined
  );

  const payload = {
    model: cfg.config.model,
    stream: true,
    messages: [{ role: "system" as const, content: systemPrompt }, ...history],
    temperature: 0.6,
    max_tokens: CHAT_GUARD.maxOutputTokens,
  };

  let upstream: Response;
  try {
    upstream = await fetch(`${cfg.config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${cfg.config.apiKey}`,
      },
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
    return jsonError(502, "upstream_unreachable", "AI 服务暂时无法连接，请稍后再试。");
  }

  if (!upstream.ok || !upstream.body) {
    console.error("[chat] upstream error status:", upstream.status);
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
