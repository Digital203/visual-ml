"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  PlugZap,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trash2,
} from "lucide-react";
import {
  BYOK_PRESETS,
  clearByok,
  loadByok,
  saveByok,
  validateByokShape,
  type ByokConfig,
  type ByokPreset,
} from "@/lib/tutor/byok";
import { testByokConnection } from "@/lib/tutor/client";
import { useLocale } from "@/lib/i18n/provider";

const EMPTY: ByokConfig = { baseUrl: "", model: "", apiKey: "" };

const PRESET_LABELS: Record<ByokPreset["id"], string> = {
  ollama: "Ollama",
  vllm: "vLLM",
  deepseek: "DeepSeek",
  openrouter: "OpenRouter",
  openai: "OpenAI",
};

type TestState =
  | { kind: "idle" }
  | { kind: "testing" }
  | { kind: "ok"; model: string; latencyMs: number }
  | { kind: "fail"; code?: string; message: string };

const FIELD_CLASS =
  "mt-1 w-full rounded-xl border border-border bg-surface px-3 py-2 font-mono text-sm text-foreground outline-none transition-colors placeholder:font-sans placeholder:text-foreground-faint focus:border-accent/60";

export function SetupContent() {
  const { locale, t } = useLocale();
  const s = t.setup;
  const [form, setForm] = useState<ByokConfig>(EMPTY);
  const [saved, setSaved] = useState<ByokConfig | null>(null);
  const [test, setTest] = useState<TestState>({ kind: "idle" });
  const [notice, setNotice] = useState<string | null>(null);
  const [showKey, setShowKey] = useState(false);

  // localStorage is an external store: read it after mount (rAF avoids a
  // synchronous setState inside the effect body flagged by the React lint).
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const existing = loadByok();
      if (existing) {
        setForm(existing);
        setSaved(existing);
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const dirty = useMemo(() => {
    if (!saved) {
      return (
        form.baseUrl.trim() !== "" || form.model.trim() !== "" || form.apiKey.trim() !== ""
      );
    }
    return (
      form.baseUrl !== saved.baseUrl ||
      form.model !== saved.model ||
      form.apiKey !== saved.apiKey
    );
  }, [form, saved]);

  const update = (patch: Partial<ByokConfig>) => {
    setForm((prev) => ({ ...prev, ...patch }));
    setTest({ kind: "idle" });
    setNotice(null);
  };

  const applyPreset = (preset: ByokPreset) => {
    setForm({ baseUrl: preset.baseUrl, model: preset.model, apiKey: "" });
    setTest({ kind: "idle" });
    setNotice(null);
  };

  const handleTest = useCallback(async () => {
    setNotice(null);
    const parsed = validateByokShape(form);
    if (!parsed.ok) {
      setTest({ kind: "fail", code: parsed.code, message: parsed.message });
      return;
    }
    setTest({ kind: "testing" });
    try {
      const res = await testByokConnection(parsed.value);
      if (res.ok) {
        setTest({ kind: "ok", model: parsed.value.model, latencyMs: res.latencyMs ?? 0 });
      } else {
        setTest({ kind: "fail", code: res.code, message: res.message });
      }
    } catch {
      setTest({
        kind: "fail",
        message: locale === "en" ? "The test was interrupted." : "测试被中断。",
      });
    }
  }, [form, locale]);

  const handleSave = () => {
    setNotice(null);
    const parsed = validateByokShape(form);
    if (!parsed.ok) {
      setTest({ kind: "fail", code: parsed.code, message: parsed.message });
      return;
    }
    if (test.kind !== "ok") {
      setNotice(s.saveNeedsTest);
      return;
    }
    saveByok(parsed.value);
    setSaved(parsed.value);
    setForm(parsed.value);
    setNotice(s.savedNotice);
  };

  const handleClear = () => {
    clearByok();
    setSaved(null);
    setForm(EMPTY);
    setTest({ kind: "idle" });
    setShowKey(false);
    setNotice(s.clearedNotice);
  };

  const localErrors = s.errLocal as Record<string, string>;
  const codeErrors = s.errCodes as Record<string, string>;

  let testMessage: string | null = null;
  let testOk = false;
  if (test.kind === "ok") {
    testOk = true;
    testMessage = s.testOk(test.model, test.latencyMs);
  } else if (test.kind === "fail") {
    const code = test.code;
    // Shape errors come from a local check with Chinese-only messages; server
    // messages are already specific in Chinese, so the code map only replaces
    // them for English.
    if (code && code in localErrors) {
      testMessage = localErrors[code] ?? test.message;
    } else if (code && locale === "en" && codeErrors[code]) {
      testMessage = codeErrors[code];
    } else {
      testMessage = test.message;
    }
  }

  const steps = [
    { n: 1, title: s.step1Title, note: s.step1Note },
    { n: 2, title: s.step2Title, note: s.step2Note },
    { n: 3, title: s.step3Title, note: s.step3Note },
  ];

  return (
    <div className="vml-grid-bg">
      <div className="mx-auto max-w-6xl px-4 py-9 sm:px-6">
        {/* Header */}
        <div className="max-w-3xl">
          <span className="vml-pill border border-border bg-surface/80 px-2.5 py-1 text-[11px] font-medium text-accent">
            <PlugZap size={12} aria-hidden />
            {s.eyebrow}
          </span>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {s.title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-foreground-muted">{s.lead}</p>
        </div>

        {/* Three steps */}
        <ol className="mt-6 grid gap-3 sm:grid-cols-3">
          {steps.map((step) => (
            <li key={step.n} className="vml-card vml-elev-1 flex items-start gap-3 px-4 py-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent">
                {step.n}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold">{step.title}</p>
                <p className="mt-0.5 text-xs text-foreground-muted">{step.note}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          {/* Form */}
          <section className="vml-card min-w-0 p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold">{s.presetsTitle}</h2>
              {saved && !dirty && (
                <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-1 text-[11px] font-medium text-success">
                  <CheckCircle2 size={12} aria-hidden />
                  {s.savedBadge}
                </span>
              )}
            </div>

            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {BYOK_PRESETS.map((preset) => {
                const active = form.baseUrl === preset.baseUrl;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    aria-pressed={active}
                    className={`rounded-xl border px-3 py-2 text-left transition-colors ${
                      active
                        ? "border-accent bg-accent-soft"
                        : "border-border bg-surface hover:border-border-strong hover:bg-surface-subtle"
                    }`}
                  >
                    <span
                      className={`block text-xs font-semibold ${active ? "text-accent" : "text-foreground"}`}
                    >
                      {PRESET_LABELS[preset.id]}
                    </span>
                    <span
                      className={`mt-0.5 block text-[11px] leading-snug ${
                        active ? "text-accent/80" : "text-foreground-muted"
                      }`}
                    >
                      {s.presetHints[preset.id]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="byok-base-url" className="block text-xs font-medium text-foreground">
                  {s.baseUrlLabel}
                </label>
                <input
                  id="byok-base-url"
                  type="url"
                  inputMode="url"
                  autoComplete="off"
                  spellCheck={false}
                  value={form.baseUrl}
                  onChange={(e) => update({ baseUrl: e.target.value })}
                  placeholder={s.baseUrlPlaceholder}
                  className={FIELD_CLASS}
                />
                <p className="mt-1 text-[11px] text-foreground-faint">{s.baseUrlHelp}</p>
              </div>

              <div>
                <label htmlFor="byok-model" className="block text-xs font-medium text-foreground">
                  {s.modelLabel}
                </label>
                <input
                  id="byok-model"
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  value={form.model}
                  onChange={(e) => update({ model: e.target.value })}
                  placeholder={s.modelPlaceholder}
                  className={FIELD_CLASS}
                />
                <p className="mt-1 text-[11px] text-foreground-faint">{s.modelHelp}</p>
              </div>

              <div>
                <label htmlFor="byok-api-key" className="block text-xs font-medium text-foreground">
                  {s.apiKeyLabel}
                </label>
                <div className="relative">
                  <input
                    id="byok-api-key"
                    type={showKey ? "text" : "password"}
                    autoComplete="off"
                    spellCheck={false}
                    value={form.apiKey}
                    onChange={(e) => update({ apiKey: e.target.value })}
                    placeholder={s.apiKeyPlaceholder}
                    className={`${FIELD_CLASS} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey((v) => !v)}
                    aria-label={showKey ? s.hideKey : s.showKey}
                    title={showKey ? s.hideKey : s.showKey}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-foreground-faint hover:bg-surface-subtle hover:text-foreground"
                  >
                    {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-foreground-faint">{s.apiKeyHelp}</p>
              </div>
            </div>

            {/* Test result */}
            <div className="mt-4 space-y-2" aria-live="polite">
              {test.kind === "testing" && (
                <p className="flex items-center gap-2 rounded-xl border border-border bg-surface-subtle px-3 py-2 text-xs text-foreground-muted">
                  <Loader2 size={13} className="animate-spin" />
                  {s.testing}
                </p>
              )}
              {testMessage && (
                <div
                  className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs leading-relaxed ${
                    testOk
                      ? "border-success/30 bg-success-soft text-foreground"
                      : "border-danger/25 bg-danger-soft text-danger"
                  }`}
                >
                  {testOk ? (
                    <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-success" aria-hidden />
                  ) : (
                    <AlertCircle size={14} className="mt-0.5 shrink-0" aria-hidden />
                  )}
                  <span className="break-words">{testMessage}</span>
                </div>
              )}
              {notice && (
                <p className="text-[11px] leading-relaxed text-accent" role="status">
                  {notice}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleTest}
                disabled={test.kind === "testing"}
                className="vml-pill vml-pill-outline px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50"
              >
                {test.kind === "testing" ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <PlugZap size={14} />
                )}
                {test.kind === "testing" ? s.testing : s.test}
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={test.kind !== "ok"}
                className="vml-pill vml-pill-primary px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                <CheckCircle2 size={14} />
                {s.save}
              </button>
              {saved && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="ml-auto inline-flex items-center gap-1 rounded-full px-3 py-2 text-xs text-foreground-faint transition-colors hover:bg-surface-subtle hover:text-danger"
                >
                  <Trash2 size={13} />
                  {s.clear}
                </button>
              )}
            </div>

            <p className="mt-3 text-[11px] leading-relaxed text-foreground-faint">
              {saved ? s.currentSaved(saved.model, saved.baseUrl) : s.noneSaved}
            </p>
          </section>

          {/* Guide + privacy */}
          <aside className="min-w-0 space-y-4">
            <section className="vml-card p-5">
              <h2 className="flex items-center gap-2 font-display text-base font-semibold">
                <Terminal size={15} className="text-accent" aria-hidden />
                {s.deployTitle}
              </h2>
              <div className="mt-3 space-y-3 text-xs leading-relaxed">
                <div>
                  <p className="flex items-center gap-1.5 font-semibold text-foreground">
                    <Sparkles size={12} className="text-accent" aria-hidden />
                    {s.cloudTitle}
                  </p>
                  <ol className="mt-1 list-decimal space-y-1 pl-4 text-foreground-muted">
                    {s.cloudSteps.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ol>
                </div>
                <div className="border-t border-border/70 pt-3">
                  <p className="flex items-center gap-1.5 font-semibold text-foreground">
                    <Server size={12} className="text-accent" aria-hidden />
                    {s.localTitle}
                  </p>
                  <ul className="mt-1.5 space-y-2">
                    {s.localSteps.map((step) => (
                      <li key={step.cmd}>
                        <code className="thin-scroll block max-w-full overflow-x-auto whitespace-nowrap rounded-lg bg-surface-subtle px-2 py-1 font-mono text-[11px] text-foreground">
                          {step.cmd}
                        </code>
                        <p className="mt-1 text-foreground-muted">{step.text}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            <section className="vml-card p-5 text-xs leading-relaxed">
              <p className="flex items-center gap-1.5 font-semibold text-foreground">
                <KeyRound size={13} className="text-accent" aria-hidden />
                {s.privacyTitle}
              </p>
              <p className="mt-1.5 text-foreground-muted">{s.privacyBody}</p>
              <p className="mt-1.5 flex items-start gap-1.5 text-foreground-faint">
                <ShieldCheck size={13} className="mt-0.5 shrink-0 text-success/80" aria-hidden />
                <span>{s.httpsNote}</span>
              </p>
            </section>

            <Link
              href="/tutor"
              className="vml-pill vml-pill-outline w-full justify-center px-4 py-2.5 text-sm"
            >
              {s.backToTutor}
              <ArrowRight size={14} />
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
