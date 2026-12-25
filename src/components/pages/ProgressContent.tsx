"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpenCheck,
  CheckCircle2,
  Download,
  Flame,
  GraduationCap,
  ListChecks,
  RotateCcw,
  Target,
  TriangleAlert,
  Upload,
} from "lucide-react";
import { COURSES } from "@/content";
import { MODULES } from "@/lib/knowledge";
import { useLocale } from "@/lib/i18n/provider";
import {
  localizedCourse,
  localizedModule,
  localizedSectionTitle,
} from "@/lib/i18n/select";
import { Reveal } from "@/components/ui/Reveal";
import {
  clearAllLearning,
  computeStats,
  exportLearningBackup,
  importLearningBackup,
  loadActivity,
  loadProgress,
  type ActivityMap,
  type LearningStats,
  type ProgressMap,
} from "@/lib/storage";
import type { Course } from "@/lib/types";

type Filter = "all" | "progress" | "done" | "none";

interface CourseRow {
  course: Course;
  done: number;
  total: number;
  lastSectionTitle: string | null;
  lastSectionId: string | null;
  quizPassed: boolean;
  updatedAt: number | null;
}

export function ProgressContent() {
  const { locale, t } = useLocale();
  const [progress, setProgress] = useState<ProgressMap>({});
  const [activity, setActivity] = useState<ActivityMap>({});
  const [filter, setFilter] = useState<Filter>("all");
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setProgress(loadProgress());
      setActivity(loadActivity());
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  // auto-dismiss the inline notice
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(timer);
  }, [notice]);

  // two-step reset: the confirmation window times out on its own
  useEffect(() => {
    if (!confirmingReset) return;
    const timer = setTimeout(() => setConfirmingReset(false), 5000);
    return () => clearTimeout(timer);
  }, [confirmingReset]);

  const catalog = useMemo(
    () => COURSES.map((c) => ({ slug: c.slug, sectionCount: c.sections.length })),
    []
  );
  const stats: LearningStats = useMemo(
    () => computeStats(progress, catalog, activity),
    [progress, catalog, activity]
  );

  const rows = useMemo<CourseRow[]>(
    () =>
      COURSES.map((course) => {
        const p = progress[course.slug];
        const completed = new Set(p?.completedSections ?? []);
        const done = course.sections.filter((s) => completed.has(s.id)).length;
        const lastSection = course.sections.find((s) => s.id === p?.lastSectionId);
        return {
          course,
          done,
          total: course.sections.length,
          lastSectionTitle: lastSection
            ? localizedSectionTitle(lastSection, locale, t.sectionKinds)
            : null,
          lastSectionId: lastSection?.id ?? null,
          quizPassed: !!p && p.quizTotal > 0 && p.quizCorrect === p.quizTotal,
          updatedAt: p?.updatedAt ?? null,
        };
      }),
    [progress, locale, t.sectionKinds]
  );

  const continuing = rows
    .filter((r) => r.done > 0 && r.done < r.total)
    .sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0))
    .slice(0, 6);

  const filtered = rows.filter((r) => {
    if (filter === "progress") return r.done > 0 && r.done < r.total;
    if (filter === "done") return r.done >= r.total;
    if (filter === "none") return r.done === 0;
    return true;
  });

  const overallPct = stats.totalSections
    ? Math.round((stats.sectionsCompleted / stats.totalSections) * 100)
    : 0;
  const peak = Math.max(1, ...stats.recent.map((d) => Math.max(d.sections, 1)));

  const reset = () => {
    if (!confirmingReset) {
      setConfirmingReset(true);
      return;
    }
    setConfirmingReset(false);
    clearAllLearning();
    setProgress({});
    setActivity({});
    setNotice({ kind: "ok", text: t.progress.resetDone });
  };

  const handleExport = () => {
    try {
      const { json, filename } = exportLearningBackup();
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNotice({ kind: "ok", text: t.progress.exportDone });
    } catch {
      setNotice({ kind: "error", text: t.progress.exportFailed });
    }
  };

  const handleImportFile = async (file: File) => {
    try {
      if (file.size > 2 * 1024 * 1024) {
        setNotice({ kind: "error", text: t.progress.importFailed });
        return;
      }
      const text = await file.text();
      const result = importLearningBackup(text);
      if (!result.ok) {
        setNotice({
          kind: "error",
          text:
            result.error === "unsupported_version"
              ? t.progress.backupVersionUnsupported
              : t.progress.importFailed,
        });
        return;
      }
      setProgress(loadProgress());
      setActivity(loadActivity());
      setConfirmingReset(false);
      setNotice({ kind: "ok", text: t.progress.importDone });
    } catch {
      setNotice({ kind: "error", text: t.progress.importFailed });
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <Reveal>
        <div className="mb-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {t.progress.title}
            </h1>
            <p className="mt-3 text-xs leading-relaxed text-foreground-muted">{t.progress.lead}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-2 text-xs font-medium text-foreground-muted transition-colors hover:border-accent/40 hover:text-accent"
            >
              <Download size={13} /> {t.progress.exportProgress}
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-2 text-xs font-medium text-foreground-muted transition-colors hover:border-accent/40 hover:text-accent"
            >
              <Upload size={13} /> {t.progress.importProgress}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              aria-label={t.progress.importProgress}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void handleImportFile(file);
              }}
            />
          </div>
        </div>
      </Reveal>

      <Reveal>
        <div className="mb-6 flex flex-col gap-2">
          <p className="flex items-start gap-2 rounded-2xl border border-border bg-surface/70 px-4 py-2.5 text-[11px] leading-relaxed text-foreground-muted">
            <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[10px] font-semibold text-accent">
              i
            </span>
            <span>{t.progress.backupHint}</span>
          </p>
          {notice && (
            <p
              role="status"
              aria-live="polite"
              className={`vml-fade-in flex items-start gap-2 rounded-2xl border px-4 py-2.5 text-xs leading-relaxed ${
                notice.kind === "ok"
                  ? "border-success/25 bg-success-soft text-success"
                  : "border-danger/25 bg-danger-soft text-danger"
              }`}
            >
              {notice.kind === "ok" ? (
                <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
              ) : (
                <TriangleAlert size={14} className="mt-0.5 shrink-0" />
              )}
              <span className="text-foreground">{notice.text}</span>
            </p>
          )}
        </div>
      </Reveal>

      {/* Overall + stat cards */}
      <Reveal>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1.35fr)]">
          <div className="vml-card vml-grid-bg relative overflow-hidden p-6">
            <div className="relative">
              <div className="text-[11px] font-medium uppercase tracking-wide text-foreground-faint">
                {t.progress.overallTitle}
              </div>
              <div className="mt-2 flex items-end gap-3">
                <span className="font-display text-5xl font-semibold tracking-tight text-accent">
                  {overallPct}%
                </span>
                <span className="pb-1.5 text-xs text-foreground-muted">
                  {t.progress.overallOf(stats.sectionsCompleted, stats.totalSections)}
                </span>
              </div>
              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
                <div
                  className="h-full rounded-full bg-accent transition-all duration-700"
                  style={{ width: `${overallPct}%` }}
                />
              </div>
              <p className="mt-4 text-[11px] leading-relaxed text-foreground-faint">
                {stats.lastActiveAt
                  ? `${t.progress.statActiveDays}: ${formatWhen(stats.lastActiveAt, t)}`
                  : t.progress.continueEmptyBody}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
            {[
              { label: t.progress.statStreak, value: t.progress.days(stats.streak), icon: Flame },
              { label: t.progress.statActiveDays, value: t.progress.days(stats.activeDays), icon: GraduationCap },
              { label: t.progress.statSections, value: `${stats.sectionsCompleted}`, icon: ListChecks },
              { label: t.progress.statCourses, value: `${stats.startedCourses} / ${COURSES.length}`, icon: BookOpenCheck },
              { label: t.progress.statFinished, value: `${stats.finishedCourses}`, icon: Award },
              {
                label: t.progress.statQuiz,
                value: t.progress.quizAcc(stats.quizCorrect, stats.quizTotal),
                icon: Target,
                hint: stats.quizTotal > 0 ? `${stats.quizCorrect} / ${stats.quizTotal}` : undefined,
              },
            ].map((c) => (
              <div key={c.label} className="vml-card flex flex-col justify-between p-4">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <c.icon size={14} />
                  </span>
                  <span className="text-[11px] leading-tight text-foreground-faint">{c.label}</span>
                </div>
                <div className="font-display mt-3 text-xl font-semibold tracking-tight">
                  {c.value}
                  {c.hint && (
                    <span className="ml-1.5 text-[11px] font-normal text-foreground-faint">
                      {c.hint}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* Continue learning */}
      <section className="mt-10">
        <Reveal>
          <h2 className="font-display mb-4 text-lg font-semibold tracking-tight">
            {t.progress.continueTitle}
          </h2>
        </Reveal>
        {continuing.length === 0 ? (
          <Reveal>
            <div className="vml-card flex flex-wrap items-center justify-between gap-4 p-6">
              <div>
                <div className="font-display text-sm font-semibold">
                  {t.progress.continueEmptyTitle}
                </div>
                <p className="mt-1 text-xs text-foreground-muted">{t.progress.continueEmptyBody}</p>
              </div>
              <Link href="/courses" className="vml-pill vml-pill-primary px-4 py-2 text-sm">
                {t.progress.continueCta}
              </Link>
            </div>
          </Reveal>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {continuing.map((r, i) => {
              const loc = localizedCourse(r.course, locale);
              const pct = Math.round((r.done / Math.max(r.total, 1)) * 100);
              return (
                <Reveal key={r.course.slug} delay={(i % 3) * 70} className="h-full">
                  <div className="vml-card vml-card-hover flex h-full flex-col p-4">
                    <div className="flex items-start gap-3">
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-semibold text-white"
                        style={{ backgroundColor: r.course.accent }}
                      >
                        {r.course.glyph}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium">{loc.name}</div>
                        <div className="text-[11px] text-foreground-faint">
                          {t.progress.sectionsOf(r.done, r.total)} · {formatWhen(r.updatedAt, t)}
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: r.course.accent }}
                      />
                    </div>
                    <Link
                      href={`/courses/${r.course.slug}?s=${r.lastSectionId ?? ""}`}
                      className="vml-pill vml-pill-outline mt-3 justify-center px-3 py-1.5 text-[11px]"
                    >
                      {t.progress.resumeCta(r.lastSectionTitle ?? loc.name)}
                    </Link>
                  </div>
                </Reveal>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent activity */}
      <section className="mt-10">
        <Reveal>
          <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <h2 className="font-display text-lg font-semibold tracking-tight">
              {t.progress.recentTitle}
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-foreground-faint">
              <LegendDot color="#1a73e8" label={t.progress.legendSection} />
              <LegendDot color="#188038" label={t.progress.legendQuiz} />
              <LegendDot color="#f9ab00" label={t.progress.legendCourse} />
            </div>
          </div>
        </Reveal>
        <Reveal>
          <div className="vml-card p-4 sm:p-5">
            {stats.activeDays === 0 && stats.recent.every((d) => d.sections + d.quizzes + d.courses === 0) ? (
              <p className="py-8 text-center text-xs text-foreground-faint">{t.progress.recentEmpty}</p>
            ) : (
              <div className="flex items-end gap-1 sm:gap-2">
                {stats.recent.map((d, i) => {
                  const h = (v: number) => `${Math.max(v === 0 ? 0 : 6, (v / peak) * 92)}%`;
                  return (
                    <div key={d.key} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
                      <div className="flex h-28 w-full items-end justify-center gap-[2px] sm:gap-[3px]">
                        <span
                          title={`${d.sections} ${t.progress.legendSection}`}
                          className="w-1/3 max-w-[10px] rounded-t bg-accent transition-all"
                          style={{ height: h(d.sections), opacity: d.sections ? 0.95 : 0.15 }}
                        />
                        <span
                          title={`${d.quizzes} ${t.progress.legendQuiz}`}
                          className="w-1/3 max-w-[10px] rounded-t bg-success transition-all"
                          style={{ height: h(d.quizzes), opacity: d.quizzes ? 0.95 : 0.15 }}
                        />
                        <span
                          title={`${d.courses} ${t.progress.legendCourse}`}
                          className="w-1/3 max-w-[10px] rounded-t bg-warning transition-all"
                          style={{ height: h(d.courses), opacity: d.courses ? 0.95 : 0.15 }}
                        />
                      </div>
                      {/* on phones every other date label is enough to orient */}
                      <span
                        className={`truncate text-[9px] text-foreground-faint ${
                          i % 2 === 1 ? "invisible sm:visible" : ""
                        }`}
                      >
                        {d.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Reveal>
      </section>

      {/* All courses */}
      <section className="mt-10">
        <Reveal>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <h2 className="font-display mr-auto text-lg font-semibold tracking-tight">
              {t.progress.coursesTitle}
            </h2>
            {(
              [
                ["all", t.progress.coursesFilterAll],
                ["progress", t.progress.coursesFilterProgress],
                ["done", t.progress.coursesFilterDone],
                ["none", t.progress.coursesFilterNone],
              ] as [Filter, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-full px-3 py-1 text-[11px] transition-colors ${
                  filter === key
                    ? "bg-accent-soft font-medium text-accent"
                    : "text-foreground-muted hover:bg-surface-subtle"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </Reveal>
        <div className="space-y-2">
          {filtered.map((r) => {
            const loc = localizedCourse(r.course, locale);
            const mod = MODULES.find((m) => m.id === r.course.moduleId);
            const modLoc = mod ? localizedModule(mod, locale) : null;
            const pct = Math.round((r.done / Math.max(r.total, 1)) * 100);
            const isDone = r.done >= r.total;
            return (
              <Link
                key={r.course.slug}
                href={`/courses/${r.course.slug}${r.lastSectionId ? `?s=${r.lastSectionId}` : ""}`}
                className="vml-card vml-card-hover flex items-center gap-4 p-3.5"
              >
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-semibold text-white"
                  style={{ backgroundColor: r.course.accent }}
                >
                  {r.course.glyph}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-medium">{loc.name}</span>
                    {isDone && <CheckCircle2 size={14} className="shrink-0 text-success" />}
                    {r.quizPassed && (
                      <span className="hidden shrink-0 rounded-full bg-success-soft px-2 py-0.5 text-[9px] font-medium text-success sm:inline">
                        {t.progress.quizPassed}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <div className="h-1 w-28 overflow-hidden rounded-full bg-surface-subtle sm:w-40">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: isDone ? "#188038" : r.course.accent }}
                      />
                    </div>
                    <span className="text-[11px] text-foreground-faint">
                      {r.done === 0 ? t.progress.notStarted : t.progress.sectionsOf(r.done, r.total)}
                      {r.lastSectionTitle ? ` · ${r.lastSectionTitle}` : ""}
                    </span>
                  </div>
                </div>
                <span className="hidden shrink-0 text-[11px] text-foreground-faint sm:inline">
                  {modLoc?.name}
                </span>
                <span className="shrink-0 text-[11px] text-foreground-faint">
                  {formatWhen(r.updatedAt, t)}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {stats.startedCourses > 0 && (
        <div className="mt-10 flex flex-col items-end gap-2">
          <button
            type="button"
            onClick={reset}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
              confirmingReset
                ? "border-danger bg-danger-soft font-medium text-danger"
                : "border-border text-foreground-muted hover:border-danger/40 hover:text-danger"
            }`}
          >
            <RotateCcw size={13} />{" "}
            {confirmingReset ? t.progress.resetConfirmNow : t.progress.reset}
          </button>
          {confirmingReset && (
            <p className="text-right text-[11px] leading-relaxed text-danger">
              {t.progress.resetConfirm}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}

function formatWhen(ts: number | null, t: ReturnType<typeof useLocale>["t"]): string {
  if (!ts) return "";
  const diff = Date.now() - ts;
  const min = Math.floor(diff / 60000);
  if (min < 1) return t.progress.justNow;
  if (min < 60) return t.progress.minutesAgo(min);
  const h = Math.floor(min / 60);
  if (h < 24) return t.progress.hoursAgo(h);
  return t.progress.daysAgo(Math.floor(h / 24));
}
