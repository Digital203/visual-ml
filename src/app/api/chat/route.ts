import { getLLMConfig, MISSING_CONFIG_MESSAGES } from "@/lib/tutor/config";
import {
  LANGUAGE_DIRECTIVES,
  buildTutorSystemPrompt,
  trimHistory,
  type ChatTurn,
  type TutorContextPayload,
} from "@/lib/tutor/prompt";
import type { Locale } from "@/lib/i18n/config";
import type { TutorMode } from "@/lib/types";

export const maxDuration = 60;

interface ChatRequestBody {
  messages?: ChatTurn[];
  context?: TutorContextPayload;
  locale?: Locale;
  mode?: TutorMode;
}

function isValidBody(body: unknown): body is ChatRequestBody & {
  messages: ChatTurn[];
} {
  if (!body || typeof body !== "object") return false;
  const b = body as ChatRequestBody;
  if (!Array.isArray(b.messages) || b.messages.length === 0) return false;
  for (const m of b.messages) {
    if (!m || (m.role !== "user" && m.role !== "assistant")) return false;
    if (typeof m.content !== "string" || m.content.trim().length === 0) return false;
  }
  return b.messages[b.messages.length - 1].role === "user";
}

/**
 * Streams an OpenAI-compatible chat completion response.
 * The API key never leaves the server.
 */
export async function POST(request: Request) {
  const cfg = getLLMConfig();
  if (!cfg.ok) {
    return Response.json(
      {
        error: "llm_not_configured",
        missing: cfg.missing,
        message: MISSING_CONFIG_MESSAGES[cfg.missing],
      },
      { status: 503 }
    );
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return Response.json(
      { error: "invalid_json", message: "请求体不是合法的 JSON。" },
      { status: 400 }
    );
  }
  if (!isValidBody(raw)) {
    return Response.json(
      {
        error: "invalid_body",
        message: "messages 必须是非空数组，且最后一条为 user 消息。",
      },
      { status: 400 }
    );
  }

  // Defensive cap on message length to avoid runaway prompts.
  const cleaned = raw.messages.slice(-16).map((m) => ({
    role: m.role,
    content: m.content.slice(0, 4000),
  }));
  const history = trimHistory(cleaned, 8);

  const systemPrompt = buildTutorSystemPrompt(
    raw.context,
    raw.mode,
    raw.locale === "en" || raw.locale === "zh"
      ? LANGUAGE_DIRECTIVES[raw.locale]
      : undefined
  );

  const payload = {
    model: cfg.config.model,
    stream: true,
    messages: [
      { role: "system" as const, content: systemPrompt },
      ...history,
    ],
    temperature: 0.6,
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
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "无法连接到 LLM 服务";
    return Response.json(
      {
        error: "upstream_unreachable",
        message: `无法连接到 LLM 服务（${cfg.config.baseUrl}）：${message}`,
      },
      { status: 502 }
    );
  }

  if (!upstream.ok || !upstream.body) {
    let detail = "";
    try {
      const text = await upstream.text();
      try {
        const j = JSON.parse(text);
        detail = j?.error?.message ?? text;
      } catch {
        detail = text;
      }
    } catch {
      // ignore
    }
    const status = upstream.status === 401 || upstream.status === 403 ? 401 : 502;
    const friendly =
      upstream.status === 401 || upstream.status === 403
        ? "LLM 服务鉴权失败（API Key 无效或权限不足），请检查 .env.local 中的 LLM_API_KEY。"
        : upstream.status === 429
          ? "LLM 服务限流或额度不足（429），请稍后再试或检查账户余额。"
          : `LLM 服务返回错误（HTTP ${upstream.status}）。`;
    return Response.json(
      {
        error: "upstream_error",
        status: upstream.status,
        message: detail ? `${friendly} 详情：${detail.slice(0, 500)}` : friendly,
      },
      { status }
    );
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
              const parsed = JSON.parse(data);
              const delta: string | undefined =
                parsed?.choices?.[0]?.delta?.content ??
                parsed?.choices?.[0]?.message?.content;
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
