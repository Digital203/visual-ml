"use client";

import type { ChatTurn, TutorContextPayload } from "@/lib/tutor/prompt";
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

async function readTextStream(body: ReadableStream<Uint8Array>, onDelta: (t: string) => void) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    onDelta(decoder.decode(value, { stream: true }));
  }
}
