"use client";

import {
  LANGUAGE_DIRECTIVES,
  buildTutorSystemPrompt,
  trimHistory,
  type ChatTurn,
  type TutorContextPayload,
} from "@/lib/tutor/prompt";
import type { DirectLLMConfig } from "@/lib/tutor/types";
import type { Locale } from "@/lib/i18n/config";
import type { TutorMode } from "@/lib/types";

export interface ChatRequestPayload {
  messages: ChatTurn[];
  mode?: TutorMode;
  context?: TutorContextPayload;
  /** interface language, so the tutor answers in it regardless of the
   *  language of the quoted course material */
  locale?: Locale;
}

/** Stream through the server proxy (API key stays server-side). */
export async function streamViaProxy(
  payload: ChatRequestPayload,
  signal: AbortSignal,
  onDelta: (text: string) => void
): Promise<void> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal,
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    let msg = `请求失败（HTTP ${res.status}）`;
    try {
      const j = await res.json();
      msg = j.message ?? msg;
    } catch {
      // keep default message
    }
    throw new Error(msg);
  }
  if (!res.body) throw new Error("服务端没有返回流。");
  await readTextStream(res.body, onDelta);
}

/** Stream straight from the LLM provider. Requires the provider to allow CORS
 *  and the API key to be exposed to the browser. */
export async function streamViaBrowser(
  config: DirectLLMConfig,
  payload: ChatRequestPayload,
  signal: AbortSignal,
  onDelta: (text: string) => void
): Promise<void> {
  const history = trimHistory(
    payload.messages.slice(-16).map((m) => ({
      role: m.role,
      content: m.content.slice(0, 4000),
    })),
    8
  );
  const body = {
    model: config.model,
    stream: true,
    temperature: 0.6,
    messages: [
      { role: "system", content: buildTutorSystemPrompt(payload.context, payload.mode, payload.locale ? LANGUAGE_DIRECTIVES[payload.locale] : undefined) },
      ...history,
    ],
  };

  let res: Response;
  try {
    res = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify(body),
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new Error(
      `无法从浏览器连接到 LLM 服务（${config.baseUrl}）。请确认该服务允许跨域访问，且当前网络可以访问它。`
    );
  }

  if (!res.ok) {
    let detail = "";
    try {
      const j = await res.json();
      detail = j?.error?.message ?? "";
    } catch {
      // ignore body parse failure
    }
    const friendly =
      res.status === 401 || res.status === 403
        ? "LLM 服务鉴权失败（API Key 无效或权限不足）。"
        : res.status === 429
          ? "LLM 服务限流或额度不足（429），请稍后再试。"
          : `LLM 服务返回错误（HTTP ${res.status}）。`;
    throw new Error(detail ? `${friendly} 详情：${detail.slice(0, 300)}` : friendly);
  }
  if (!res.body) throw new Error("LLM 服务没有返回流。");

  const decoder = new TextDecoder();
  let buffer = "";
  const reader = res.body.getReader();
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
      if (data === "[DONE]") return;
      try {
        const parsed = JSON.parse(data);
        const delta: string | undefined =
          parsed?.choices?.[0]?.delta?.content ?? parsed?.choices?.[0]?.message?.content;
        if (delta) onDelta(delta);
      } catch {
        // skip malformed chunk
      }
    }
  }
}

async function readTextStream(body: ReadableStream<Uint8Array>, onDelta: (t: string) => void) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    onDelta(decoder.decode(value, { stream: true }));
  }
}
