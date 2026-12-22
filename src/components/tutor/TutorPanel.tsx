"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MathMarkdown } from "@/components/MathMarkdown";
import {
  loadConversations,
  upsertConversation,
  deleteConversation,
  makeId,
  makeMessage,
} from "@/lib/storage";
import type {
  Conversation,
  TutorContext,
  TutorMessage,
  TutorMode,
} from "@/lib/types";
import { TUTOR_MODES } from "@/lib/tutor/prompt";
import { Send, Loader2, AlertCircle, Trash2, Plus, Sparkles } from "lucide-react";

interface TutorPanelProps {
  context?: TutorContext;
  /** extra excerpt of current chapter sent as courseExcerpt, bounded below */
  courseExcerpt?: string;
  /** recommended follow-up questions for the current context */
  suggestions?: string[];
  /** fixed conversation id to load for course-bound tutor */
  conversationId?: string;
  /** compact layout (for the learning workspace sidebar) */
  compact?: boolean;
  onMessagesChange?: (messages: TutorMessage[]) => void;
}

const MAX_EXCERPT_CHARS = 1400;

interface StatusState {
  loaded: boolean;
  configured: boolean;
  model?: string;
  message?: string;
}

export function TutorPanel({
  context,
  courseExcerpt,
  suggestions = [],
  conversationId,
  compact = false,
  onMessagesChange,
}: TutorPanelProps) {
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<StatusState>({ loaded: false, configured: false });
  const [pendingMode, setPendingMode] = useState<TutorMode | undefined>(
    context ? "intuitive" : undefined
  );
  const [showHistory, setShowHistory] = useState(false);
  const [historyList, setHistoryList] = useState<Conversation[]>([]);

  const convIdRef = useRef<string>(conversationId ?? "");
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    convIdRef.current = conversationId ?? "";
  }, [conversationId]);

  // Load LLM status once
  useEffect(() => {
    let cancelled = false;
    fetch("/api/tutor/status")
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        setStatus({
          loaded: true,
          configured: Boolean(d.configured),
          model: d.model,
          message: d.message,
        });
      })
      .catch(() => {
        if (!cancelled)
          setStatus({
            loaded: true,
            configured: false,
            message: "无法检测 LLM 配置状态。",
          });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Load persisted conversation after mount (localStorage is an external store,
  // so this cannot be done during render without a hydration mismatch).
  useEffect(() => {
    const list = loadConversations();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from localStorage after mount
    setHistoryList(list);
    if (conversationId) {
      const found = list.find((c) => c.id === conversationId);
      if (found) {
        setMessages(found.messages);
        onMessagesChange?.(found.messages);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streaming]);

  const persist = useCallback(
    (msgs: TutorMessage[]) => {
      if (msgs.length === 0) return;
      if (!convIdRef.current) convIdRef.current = makeId("conv");
      const existing = loadConversations().find((c) => c.id === convIdRef.current);
      const conv: Conversation = {
        id: convIdRef.current,
        title:
          context?.courseTitle ??
          existing?.title ??
          msgs.find((m) => m.role === "user")?.content.slice(0, 40) ??
          "新对话",
        context: existing?.context ?? context ?? {},
        messages: msgs,
        updatedAt: Date.now(),
      };
      const updated = upsertConversation(conv);
      setHistoryList(updated);
    },
    [context]
  );

  const sendMessage = useCallback(
    async (text: string, mode?: TutorMode) => {
      const content = text.trim();
      if (!content || streaming) return;
      setError(null);

      if (!status.configured) {
        setError(
          status.message ??
            "AI Tutor 尚未配置 LLM API。请按页面提示配置 .env.local 后重启服务。"
        );
        return;
      }

      const userMsg = makeMessage("user", content, mode);
      const nextMessages = [...messages, userMsg];
      setMessages(nextMessages);
      onMessagesChange?.(nextMessages);
      setInput("");
      setStreaming(true);

      const assistantMsg = makeMessage("assistant", "", mode);
      setMessages([...nextMessages, assistantMsg]);

      const controller = new AbortController();
      abortRef.current = controller;

      const excerpt = courseExcerpt
        ? courseExcerpt.slice(0, MAX_EXCERPT_CHARS)
        : undefined;

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            messages: nextMessages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
            mode,
            context: context
              ? { ...context, courseExcerpt: excerpt, selectedQuestion: content }
              : { selectedQuestion: content },
          }),
        });

        if (!res.ok) {
          let msg = `请求失败（HTTP ${res.status}）`;
          try {
            const j = await res.json();
            msg = j.message ?? msg;
          } catch {
            // ignore
          }
          throw new Error(msg);
        }
        if (!res.body) throw new Error("服务端没有返回流。");

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let acc = "";
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          acc += decoder.decode(value, { stream: true });
          assistantMsg.content = acc;
          const snapshot = [...nextMessages, { ...assistantMsg }];
          setMessages(snapshot);
        }
        const finalMessages = [...nextMessages, { ...assistantMsg }];
        setMessages(finalMessages);
        onMessagesChange?.(finalMessages);
        persist(finalMessages);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          const finalMessages = [...nextMessages, { ...assistantMsg }];
          setMessages(finalMessages);
          if (assistantMsg.content) persist(finalMessages);
        } else {
          const message =
            err instanceof Error ? err.message : "发生未知错误，请重试。";
          setError(message);
          setMessages(nextMessages);
          onMessagesChange?.(nextMessages);
        }
      } finally {
        setStreaming(false);
        abortRef.current = null;
      }
    },
    [messages, streaming, status, context, courseExcerpt, persist, onMessagesChange]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mode = pendingMode;
    setPendingMode(undefined);
    sendMessage(input, mode);
  };

  const handleClear = () => {
    abortRef.current?.abort();
    setMessages([]);
    onMessagesChange?.([]);
    setError(null);
    if (conversationId) deleteConversation(conversationId);
  };

  const modeButtons = useMemo(
    () => (compact ? TUTOR_MODES.filter((m) => m.id !== "test") : TUTOR_MODES),
    [compact]
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <Sparkles size={15} className="text-accent" />
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold leading-tight">AI Tutor</div>
          {context?.courseTitle ? (
            <div className="truncate text-[11px] text-foreground-faint">
              当前课程：{context.courseTitle}
              {context.chapterTitle ? ` · ${context.chapterTitle}` : ""}
            </div>
          ) : (
            <div className="text-[11px] text-foreground-faint">
              自由提问机器学习问题
            </div>
          )}
        </div>
        {!conversationId && (
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            className="rounded-md px-2 py-1 text-xs text-foreground-muted hover:bg-surface-subtle"
          >
            历史
          </button>
        )}
        <button
          type="button"
          onClick={handleClear}
          title="清空当前对话"
          className="rounded-md p-1.5 text-foreground-faint hover:bg-surface-subtle hover:text-danger"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {/* Status banner */}
      {status.loaded && !status.configured && (
        <div className="m-3 rounded-lg border border-warning/30 bg-warning-soft px-3 py-2.5 text-xs leading-relaxed text-foreground">
          <div className="flex items-start gap-2">
            <AlertCircle size={14} className="mt-0.5 shrink-0 text-warning" />
            <div>
              <p className="font-medium text-warning">LLM API 尚未配置</p>
              <p className="mt-1 text-foreground-muted">
                在项目根目录创建 <code className="rounded bg-white/60 px-1">.env.local</code>，填入：
              </p>
              <pre className="mt-1.5 overflow-x-auto rounded bg-white/70 p-2 font-mono text-[11px] leading-relaxed">
{`LLM_API_KEY=sk-...
LLM_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4o-mini`}
              </pre>
              <p className="mt-1 text-foreground-muted">
                保存后重启 <code className="rounded bg-white/60 px-1">npm run dev</code>。
                支持任何 OpenAI 兼容接口（DeepSeek、OpenRouter、Ollama 等）。
              </p>
            </div>
          </div>
        </div>
      )}

      {/* History dropdown (standalone tutor) */}
      {showHistory && !conversationId && (
        <div className="thin-scroll max-h-44 overflow-y-auto border-b border-border bg-surface-subtle/50 px-3 py-2">
          {historyList.length === 0 && (
            <p className="py-2 text-xs text-foreground-faint">还没有历史对话。</p>
          )}
          {historyList.map((c) => (
            <div
              key={c.id}
              className="flex items-center gap-2 rounded-md px-2 py-1.5 text-xs hover:bg-surface"
            >
              <button
                type="button"
                className="min-w-0 flex-1 truncate text-left"
                onClick={() => {
                  convIdRef.current = c.id;
                  setMessages(c.messages);
                  setShowHistory(false);
                }}
              >
                {c.title}
              </button>
              <button
                type="button"
                className="text-foreground-faint hover:text-danger"
                onClick={() => setHistoryList(deleteConversation(c.id))}
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Messages */}
      <div
        ref={scrollRef}
        className="thin-scroll min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4"
      >
        {messages.length === 0 && (
          <div className="rounded-lg border border-dashed border-border-strong/60 bg-surface-subtle/40 p-4 text-xs leading-relaxed text-foreground-muted">
            {context
              ? "我已读取当前课程与章节内容。你可以直接提问，或选择下方的讲解模式。"
              : "问我任何机器学习问题：概念解释、公式推导、代码实现、科研应用……"}
          </div>
        )}
        {messages.map((m, idx) => {
          const isLast = idx === messages.length - 1;
          return (
            <div
              key={m.id + idx}
              className={m.role === "user" ? "flex justify-end" : "flex justify-start"}
            >
              <div
                className={
                  m.role === "user"
                    ? "max-w-[88%] rounded-xl rounded-br-sm bg-accent px-3.5 py-2 text-sm leading-relaxed text-white"
                    : "w-full rounded-xl rounded-bl-sm border border-border bg-surface px-3.5 py-2.5 text-sm"
                }
              >
                {m.role === "user" ? (
                  <p className="whitespace-pre-wrap">{m.content}</p>
                ) : (
                  <>
                    {m.content ? (
                      <MathMarkdown>{m.content}</MathMarkdown>
                    ) : streaming && isLast ? (
                      <span className="inline-flex items-center gap-2 text-xs text-foreground-faint">
                        <Loader2 size={13} className="animate-spin" />
                        思考中…
                      </span>
                    ) : null}
                    {streaming && isLast && m.content && (
                      <span className="vml-caret" />
                    )}
                  </>
                )}
                {m.role === "user" && m.mode && (
                  <div className="mt-1 text-[10px] text-white/70">
                    {TUTOR_MODES.find((x) => x.id === m.mode)?.labelZh}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-danger/25 bg-danger-soft px-3 py-2 text-xs text-danger">
            <AlertCircle size={14} className="mt-0.5 shrink-0" />
            <span className="break-all">{error}</span>
          </div>
        )}
      </div>

      {/* Suggestions */}
      {messages.length === 0 && suggestions.length > 0 && (
        <div className="flex flex-wrap gap-1.5 px-4 pb-2">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              disabled={streaming}
              onClick={() => sendMessage(s, pendingMode)}
              className="rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] text-foreground-muted transition-colors hover:border-accent/40 hover:bg-accent-soft hover:text-accent disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Mode selector */}
      <div className="flex flex-wrap gap-1.5 border-t border-border px-4 pt-3">
        {modeButtons.map((m) => {
          const active = pendingMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              disabled={streaming}
              onClick={() => {
                if (pendingMode === m.id && !input.trim()) {
                  setPendingMode(undefined);
                  return;
                }
                setPendingMode(m.id);
              }}
              className={`rounded-full border px-2.5 py-1 text-[11px] transition-colors disabled:opacity-50 ${
                active
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-border bg-surface text-foreground-muted hover:border-border-strong hover:text-foreground"
              }`}
              title={m.label}
            >
              {m.labelZh}
            </button>
          );
        })}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="px-4 pb-3 pt-2">
        <div className="flex items-end gap-2 rounded-xl border border-border bg-surface p-2 focus-within:border-accent/60">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e as unknown as React.FormEvent);
              }
            }}
            rows={compact ? 2 : 3}
            placeholder={
              status.configured
                ? "输入问题，Enter 发送，Shift+Enter 换行"
                : "配置 LLM API 后即可提问"
            }
            className="max-h-32 min-h-[2.25rem] flex-1 resize-none bg-transparent px-1.5 py-1 text-sm outline-none placeholder:text-foreground-faint"
          />
          <button
            type="submit"
            disabled={streaming || !input.trim() || !status.configured}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="发送"
          >
            {streaming ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Send size={14} />
            )}
          </button>
        </div>
        {pendingMode && (
          <p className="mt-1.5 flex items-center gap-1 text-[11px] text-accent">
            <Plus size={11} />
            下一条消息将以「
            {TUTOR_MODES.find((m) => m.id === pendingMode)?.labelZh}」模式回答
          </p>
        )}
      </form>
    </div>
  );
}
