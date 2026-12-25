import {
  TUTOR_MODES,
  trimHistory,
  type ChatTurn,
  type TutorContextPayload,
} from "@/lib/tutor/prompt";
import type { Locale } from "@/lib/i18n/config";
import type { TutorMode } from "@/lib/types";

/** Hard limits applied to every /api/chat request on the server. */
export const CHAT_GUARD = {
  maxMessages: 16,
  maxMessageChars: 4000,
  maxTotalMessageChars: 32000,
  maxContextChars: 8192,
  maxOutputTokens: 1200,
} as const;

const CONTEXT_FIELDS = [
  "courseSlug",
  "courseTitle",
  "chapterId",
  "chapterTitle",
  "concept",
  "visualDescription",
  "courseExcerpt",
  "selectedQuestion",
] as const;

const MODE_IDS = new Set<string>(TUTOR_MODES.map((m) => m.id));

export type ChatGuardErrorCode = "invalid_body" | "invalid_context";

export interface ValidatedChatRequest {
  history: ChatTurn[];
  context?: TutorContextPayload;
  locale?: Locale;
  mode?: TutorMode;
}

export type ChatGuardResult =
  | { ok: true; value: ValidatedChatRequest }
  | { ok: false; code: ChatGuardErrorCode; message: string };

function invalid(message: string): ChatGuardResult {
  return { ok: false, code: "invalid_body", message };
}

/**
 * Validate the raw JSON body of /api/chat. Rejects malformed payloads and
 * anything that could inflate the prompt beyond the configured limits.
 */
export function validateChatRequest(raw: unknown): ChatGuardResult {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return invalid("请求体必须是 JSON 对象。");
  }
  const body = raw as Record<string, unknown>;
  const messages = body.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return invalid("messages 必须是非空数组。");
  }
  if (messages.length > CHAT_GUARD.maxMessages) {
    return invalid(`messages 最多 ${CHAT_GUARD.maxMessages} 条。`);
  }

  const cleaned: ChatTurn[] = [];
  let totalChars = 0;
  for (const item of messages) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      return invalid("messages 中的每一项都必须是对象。");
    }
    const { role, content } = item as { role?: unknown; content?: unknown };
    if (role !== "user" && role !== "assistant") {
      return invalid("消息角色只能是 user 或 assistant。");
    }
    if (typeof content !== "string" || content.trim().length === 0) {
      return invalid("消息内容不能为空。");
    }
    if (content.length > CHAT_GUARD.maxMessageChars) {
      return invalid(`单条消息不能超过 ${CHAT_GUARD.maxMessageChars} 字符。`);
    }
    totalChars += content.length;
    if (totalChars > CHAT_GUARD.maxTotalMessageChars) {
      return invalid("对话内容总长度超出限制。");
    }
    cleaned.push({ role, content });
  }
  if (cleaned[cleaned.length - 1].role !== "user") {
    return invalid("最后一条消息必须是 user 消息。");
  }

  let mode: TutorMode | undefined;
  if (body.mode !== undefined && body.mode !== null) {
    if (typeof body.mode !== "string" || !MODE_IDS.has(body.mode)) {
      return invalid("mode 不是受支持的讲解模式。");
    }
    mode = body.mode as TutorMode;
  }

  let locale: Locale | undefined;
  if (body.locale !== undefined && body.locale !== null) {
    if (body.locale !== "zh" && body.locale !== "en") {
      return invalid("locale 只能是 zh 或 en。");
    }
    locale = body.locale;
  }

  const ctxResult = validateContext(body.context);
  if (!ctxResult.ok) return ctxResult;

  return {
    ok: true,
    value: {
      history: trimHistory(cleaned, 8),
      context: ctxResult.context,
      locale,
      mode,
    },
  };
}

export type ContextGuardResult =
  | { ok: true; context?: TutorContextPayload }
  | { ok: false; code: "invalid_context"; message: string };

/** Whitelist context fields, require strings, and cap the combined length. */
export function validateContext(raw: unknown): ContextGuardResult {
  if (raw === undefined || raw === null) return { ok: true };
  if (typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, code: "invalid_context", message: "context 必须是对象。" };
  }
  const source = raw as Record<string, unknown>;
  const context: Record<string, string> = {};
  let total = 0;
  for (const key of CONTEXT_FIELDS) {
    const value = source[key];
    if (value === undefined || value === null) continue;
    if (typeof value !== "string") {
      return {
        ok: false,
        code: "invalid_context",
        message: `context.${key} 必须是字符串。`,
      };
    }
    total += value.length;
    if (total > CHAT_GUARD.maxContextChars) {
      return {
        ok: false,
        code: "invalid_context",
        message: `context 总长度不能超过 ${CHAT_GUARD.maxContextChars} 字符。`,
      };
    }
    context[key] = value;
  }
  return Object.keys(context).length > 0
    ? { ok: true, context: context as TutorContextPayload }
    : { ok: true };
}
