"use client";

import type { ChatTurn, TutorContextPayload } from "@/lib/tutor/prompt";
import type { Locale } from "@/lib/i18n/config";
import type { TutorMode } from "@/lib/types";
import { buildByokHeaders, type ByokConfig } from "@/lib/tutor/byok";

export interface ChatRequestPayload {
  messages: ChatTurn[];
  mode?: TutorMode;
  context?: TutorContextPayload;
  /** interface language, so the tutor answers in it regardless of the
   *  language of the quoted course material */
  locale?: Locale;
}

/**
 * Stream through the server proxy. Without `byok` the site's server-side key
 * is used; with `byok` the visitor's own credentials are attached as headers
 * and relayed to their endpoint for this request only.
 */
export async function streamViaProxy(
  payload: ChatRequestPayload,
  signal: AbortSignal,
  onDelta: (text: string) => void,
  byok?: ByokConfig | null
): Promise<void> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (byok) Object.assign(headers, buildByokHeaders(byok));

  const res = await fetch("/api/chat", {
    method: "POST",
    headers,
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

export interface ByokTestResult {
  ok: boolean;
  message: string;
  latencyMs?: number;
  /** machine-readable failure code from /api/tutor/test, when available */
  code?: string;
}

/** Ask the server to send a 1-token probe to the visitor's endpoint. */
export async function testByokConnection(
  config: ByokConfig,
  signal?: AbortSignal
): Promise<ByokTestResult> {
  let res: Response;
  try {
    res = await fetch("/api/tutor/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal,
      body: JSON.stringify(config),
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    return { ok: false, message: "无法连接本站服务器，请检查网络后重试。" };
  }

  let data: { ok?: boolean; code?: string; message?: string; latencyMs?: number } = {};
  try {
    data = await res.json();
  } catch {
    // fall through with defaults
  }
  if (res.ok && data.ok) {
    return { ok: true, message: "", latencyMs: data.latencyMs };
  }
  return {
    ok: false,
    code: data.code,
    message: data.message ?? `测试失败（HTTP ${res.status}）`,
  };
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
