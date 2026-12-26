"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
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
import { streamViaProxy } from "@/lib/tutor/client";
import {
  BYOK_CHANGE_EVENT,
  loadByok,
  type ByokConfig,
} from "@/lib/tutor/byok";
import { useLocale } from "@/lib/i18n/provider";
import {
  Send,
  Loader2,
  AlertCircle,
  Trash2,
  Plus,
  Sparkles,
  KeyRound,
  ArrowRight,
} from "lucide-react";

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
  available: boolean;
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
  const { locale, t } = useLocale();
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<StatusState>({
    loaded: false,
    configured: false,
    available: false,
  });
  const [pendingMode, setPendingMode] = useState<TutorMode | undefined>(
    context ? "intuitive" : undefined
  );
  const [showHistory, setShowHistory] = useState(false);
  const [historyList, setHistoryList] = useState<Conversation[]>([]);
  const [byok, setByok] = useState<ByokConfig | null>(null);

  const convIdRef = useRef<string>(conversationId ?? "");
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    convIdRef.current = conversationId ?? "";
  }, [conversationId]);

  // Pick up the visitor's own model config (localStorage) and stay in sync
  // with the /setup page in this tab and with other tabs.
  useEffect(() => {
    const sync = () => {
      setByok(loadByok());
    };
    const id = requestAnimationFrame(sync);
    window.addEventListener(BYOK_CHANGE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener(BYOK_CHANGE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const usingByok = byok !== null;
  const canSend = status.configured || usingByok;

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
          available: d.configured ? d.available !== false : false,
          message: d.message,
        });
      })
      .catch(() => {
        if (!cancelled)
          setStatus({
            loaded: true,
            configured: false,
            available: false,
            message: undefined,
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
          t.tutor.newChat,
        context: existing?.context ?? context ?? {},
        messages: msgs,
        updatedAt: Date.now(),
      };
      const updated = upsertConversation(conv);
      setHistoryList(updated);
    },
    [context, t]
  );

  const sendMessage = useCallback(
    async (text: string, mode?: TutorMode) => {
      const content = text.trim();
      if (!content || streaming) return;
      setError(null);

      if (!status.configured && !byok) {
        setError(
          status.message ??
            (locale === "en"
              ? "The AI Tutor has no LLM API configured yet. Follow the setup note and restart the server."
              : t.tutor.notConfiguredTitle)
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

      const payload = {
        // keep the last 16 turns — the server rejects longer histories
        messages: nextMessages.slice(-16).map((m) => ({
          role: m.role,
          content: m.content,
        })),
        mode,
        locale,
        context: context
          ? { ...context, courseExcerpt: excerpt, selectedQuestion: content }
          : { selectedQuestion: content },
      };

      try {
        let acc = "";
        const onDelta = (chunk: string) => {
          acc += chunk;
          assistantMsg.content = acc;
          const snapshot = [...nextMessages, { ...assistantMsg }];
          setMessages(snapshot);
        };

        await streamViaProxy(payload, controller.signal, onDelta, byok);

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
            err instanceof Error
              ? err.message
              : locale === "en"
                ? "Something went wrong. Please try again."
                : "发生未知错误，请重试。";
          setError(message);
          setMessages(nextMessages);
          onMessagesChange?.(nextMessages);
        }
      } finally {
        setStreaming(false);
        abortRef.current = null;
      }
    },
    [messages, streaming, status, byok, context, courseExcerpt, persist, onMessagesChange, locale, t]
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
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent-soft text-accent">
          <Sparkles size={15} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="font-display text-sm font-semibold leading-tight">
            {t.nav.tutor}
          </div>
          {context?.courseTitle ? (
            <div className="truncate text-[11px] text-foreground-faint">
              {t.workspace.tutorHere(
                context.courseTitle,
                context.chapterTitle ?? ""
              )}
            </div>
          ) : (
            <div className="text-[11px] text-foreground-faint">{t.tutor.freeAsk}</div>
          )}
        </div>
        {!conversationId && (
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            className="rounded-full px-2.5 py-1 text-xs text-foreground-muted hover:bg-surface-subtle"
          >
            {t.tutor.history}
          </button>
        )}
        <button
          type="button"
          onClick={handleClear}
          title={t.tutor.clearChat}
          aria-label={t.tutor.clearChat}
          className="rounded-full p-1.5 text-foreground-faint hover:bg-surface-subtle hover:text-danger"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {/* BYOK strip */}
      {byok && (
        <div className="flex items-center gap-2 border-b border-border bg-accent-soft/70 px-4 py-1.5 text-[11px] text-accent">
          <KeyRound size={12} className="shrink-0" aria-hidden />
          <span className="min-w-0 flex-1 truncate">{t.tutor.usingByok(byok.model)}</span>
          <Link
            href="/setup"
            className="shrink-0 font-medium underline-offset-2 hover:underline"
          >
            {t.tutor.changeModel}
          </Link>
        </div>
      )}

      {/* Status banner */}
      {status.loaded && !status.configured && !byok && (
        <div className="m-3 rounded-lg border border-warning/30 bg-warning-soft px-3 py-2.5 text-xs leading-relaxed text-foreground">
          <div className="flex items-start gap-2">
            <AlertCircle size={14} className="mt-0.5 shrink-0 text-warning" />
            <div>
              <p className="font-medium text-warning">{t.tutor.notConfiguredTitle}</p>
              <p className="mt-1 text-foreground-muted">
                {t.tutor.notConfiguredLead}{" "}
                <code className="rounded bg-white/60 px-1">.env.local</code>{" "}
                {t.tutor.notConfiguredLead2}
              </p>
              <pre className="mt-1.5 overflow-x-auto rounded bg-white/70 p-2 font-mono text-[11px] leading-relaxed">
{`LLM_API_KEY=sk-...
LLM_BASE_URL=https://api.openai.com/v1
LLM_MODEL=gpt-4o-mini`}
              </pre>
              <p className="mt-1 text-foreground-muted">
                {t.tutor.notConfiguredFooter}{" "}
                <code className="rounded bg-white/60 px-1">npm run dev</code>
                {t.tutor.notConfiguredFooter2}
              </p>
              <Link
                href="/setup"
                className="vml-pill vml-pill-primary mt-2.5 px-3 py-1.5 text-[11px]"
              >
                {t.tutor.connectOwnModel}
                <ArrowRight size={12} />
              </Link>
            </div>
          </div>
        </div>
      )}
      {status.loaded && status.configured && !status.available && (
        <div className="m-3 rounded-lg border border-warning/30 bg-warning-soft px-3 py-2.5 text-xs leading-relaxed text-foreground">
          <div className="flex items-start gap-2">
            <AlertCircle size={14} className="mt-0.5 shrink-0 text-warning" />
            <div className="min-w-0">
              <p>{status.message ?? t.tutor.serviceUnavailable}</p>
              {!byok && (
                <Link
                  href="/setup"
                  className="mt-1.5 inline-flex items-center gap-1 font-medium text-accent hover:underline"
                >
                  {t.tutor.connectOwnModel}
                  <ArrowRight size={12} />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* History dropdown (standalone tutor) */}
      {showHistory && !conversationId && (
        <div className="thin-scroll max-h-44 overflow-y-auto border-b border-border bg-surface-subtle/50 px-3 py-2">
          {historyList.length === 0 && (
            <p className="py-2 text-xs text-foreground-faint">{t.tutor.historyEmpty}</p>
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
            {context ? t.tutor.emptyWithContext : t.tutor.emptyPlain}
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
                        {t.tutor.thinking}
                      </span>
                    ) : null}
                    {streaming && isLast && m.content && (
                      <span className="vml-caret" />
                    )}
                    {m.content && !(streaming && isLast) && (
                      <p className="mt-2 border-t border-border/70 pt-1.5 text-[10px] leading-relaxed text-foreground-faint">
                        {t.tutor.aiDisclaimer}
                      </p>
                    )}
                  </>
                )}
                {m.role === "user" && m.mode && (
                  <div className="mt-1 text-[10px] text-white/70">
                    {(() => {
                      const mm = TUTOR_MODES.find((x) => x.id === m.mode);
                      return mm ? (locale === "en" ? mm.label : mm.labelZh) : "";
                    })()}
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
              {locale === "en" ? m.label : m.labelZh}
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
              canSend ? t.tutor.placeholder : t.tutor.placeholderDisabled
            }
            className="max-h-32 min-h-[2.25rem] flex-1 resize-none bg-transparent px-1.5 py-1 text-sm outline-none placeholder:text-foreground-faint"
          />
          <button
            type="submit"
            disabled={streaming || !input.trim() || !canSend}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-40"
            aria-label={t.tutor.send}
          >
            {streaming ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Send size={14} />
            )}
          </button>
        </div>
        <p className="mt-1.5 text-[10px] leading-relaxed text-foreground-faint">
          {t.tutor.privacyNote}
        </p>
        {pendingMode && (
          <p className="mt-1.5 flex items-center gap-1 text-[11px] text-accent">
            <Plus size={11} />
            {t.tutor.modeNote((() => {
              const mm = TUTOR_MODES.find((m) => m.id === pendingMode);
              return mm ? (locale === "en" ? mm.label : mm.labelZh) : "";
            })())}
          </p>
        )}
      </form>
    </div>
  );
}
