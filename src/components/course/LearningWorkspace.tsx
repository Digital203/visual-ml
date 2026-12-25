"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Lightbulb,
  FlaskConical,
  Code2,
  ListChecks,
  Link2,
  X,
  XCircle,
  RotateCcw,
  Sparkles,
  ChartPie,
  History,
} from "lucide-react";
import type { Course, CourseSection, QuizQuestion } from "@/lib/types";
import { MathMarkdown } from "@/components/MathMarkdown";
import { Widget } from "@/components/widgets/WidgetRegistry";
import { TutorPanel } from "@/components/tutor/TutorPanel";
import { MobileLabNotice } from "@/components/ui/MobileLabNotice";
import {
  loadProgress,
  markSectionComplete,
  recordQuizResult,
  touchCourse,
  resumeSection,
  type ProgressMap,
} from "@/lib/storage";
import { MODULES, getNode } from "@/lib/knowledge";
import { getCourse } from "@/content";
import { useLocale } from "@/lib/i18n/provider";
import {
  localizedCourse,
  localizedModule,
  localizedNode,
  localizedSection,
  localizedSectionTitle,
} from "@/lib/i18n/select";
import type { UICopy } from "@/lib/i18n/ui";
import type { Locale } from "@/lib/i18n/config";

const KIND_ICONS: Record<
  CourseSection["kind"],
  React.ComponentType<{ size?: number; className?: string }>
> = {
  objectives: ListChecks,
  motivation: Lightbulb,
  intuition: BookOpen,
  concepts: BookOpen,
  math: BookOpen,
  visual: BookOpen,
  experiment: FlaskConical,
  code: Code2,
  applications: Lightbulb,
  check: ListChecks,
  summary: BookOpen,
  related: Link2,
};

export function LearningWorkspace({
  course,
  initialSectionId,
}: {
  course: Course;
  initialSectionId?: string;
}) {
  const { locale, t } = useLocale();
  const firstId = course.sections[0]?.id ?? "";
  const [progress, setProgress] = useState<ProgressMap>({});
  const [activeId, setActiveId] = useState<string>(initialSectionId ?? firstId);
  const [resumedFrom, setResumedFrom] = useState<string | null>(null);
  const [tutorOpenMobile, setTutorOpenMobile] = useState(false);
  const chipStripRef = useRef<HTMLDivElement>(null);

  // hydrate progress from localStorage after mount (server render must not
  // read it), then restore the last-read section
  useEffect(() => {
    const saved = loadProgress();
    const raf = requestAnimationFrame(() => setProgress(saved));
    let raf2 = 0;
    if (!initialSectionId) {
      const ids = course.sections.map((s) => s.id);
      const resume = resumeSection(saved, course.slug, ids);
      if (resume && resume !== firstId) {
        raf2 = requestAnimationFrame(() => {
          setActiveId(resume);
          setResumedFrom(resume);
        });
      }
    }
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(raf2);
    };
  }, [course.slug, course.sections, firstId, initialSectionId]);

  useEffect(() => {
    touchCourse(course.slug, activeId);
  }, [course.slug, activeId]);

  // keep the active section chip visible in the mobile strip
  useEffect(() => {
    const strip = chipStripRef.current;
    if (!strip) return;
    const chip = strip.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!chip) return;
    const target = chip.offsetLeft - strip.clientWidth / 2 + chip.clientWidth / 2;
    strip.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
  }, [activeId, locale]);

  const activeIndex = Math.max(
    0,
    course.sections.findIndex((s) => s.id === activeId)
  );
  const rawActive = course.sections[activeIndex] ?? course.sections[0];
  const active = useMemo(
    () => localizedSection(rawActive, locale),
    [rawActive, locale]
  );

  const courseProgress = progress[course.slug];
  const completed = new Set(courseProgress?.completedSections ?? []);
  const total = course.sections.length;
  const completedCount = course.sections.filter((s) => completed.has(s.id)).length;

  const goTo = (id: string) => {
    setActiveId(id);
    setProgress(markSectionComplete(course.slug, activeId, id));
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const completeCurrent = () => {
    setProgress(markSectionComplete(course.slug, active.id));
  };

  const prev = course.sections[activeIndex - 1];
  const next = course.sections[activeIndex + 1];

  const rawModule = MODULES.find((m) => m.id === course.moduleId);
  const mod = rawModule ? localizedModule(rawModule, locale) : null;
  const courseLoc = localizedCourse(course, locale);
  const activeTitle = localizedSectionTitle(rawActive, locale, t.sectionKinds);

  const tutorContext = {
    courseSlug: course.slug,
    courseTitle: courseLoc.name,
    chapterId: active.id,
    chapterTitle: activeTitle,
    concept: activeTitle,
    visualDescription:
      active.kind === "experiment"
        ? locale === "en"
          ? `${activeTitle} interactive experiment — the learner can adjust parameters and watch the visualisation update in real time.`
          : `${activeTitle} 交互实验，用户可以调整参数并实时观察可视化变化。`
        : undefined,
  };

  const tutorSuggestions =
    locale === "en"
      ? [
          "What does each part of this formula mean?",
          "Can you explain this with an intuitive analogy?",
          "How does this connect to what came before?",
        ]
      : [
          "这个公式的每一部分是什么意思？",
          "能不能用一个直觉类比解释？",
          "这和前面学的内容有什么联系？",
        ];

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-28 pt-5 sm:px-6 lg:pb-5">
      {/* Breadcrumb */}
      <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-foreground-faint">
        <Link href="/courses" className="transition-colors hover:text-accent">
          {t.nav.courses}
        </Link>
        <span>/</span>
        <span>{mod?.name}</span>
        <span>/</span>
        <span className="text-foreground-muted">{courseLoc.name}</span>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[250px_minmax(0,1fr)_360px]">
        {/* Left: course nav */}
        <aside className="hidden lg:block">
          <div className="thin-scroll sticky top-[80px] max-h-[calc(100vh-104px)] overflow-y-auto pr-1">
            <div className="vml-card mb-3 p-3.5">
              <div className="text-[11px] font-medium" style={{ color: course.accent }}>
                {mod?.name}
              </div>
              <div className="font-display mt-0.5 text-sm font-semibold leading-snug">
                {courseLoc.name}
              </div>
              {completedCount > 0 && (
                <Link
                  href="/progress"
                  className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-accent hover:underline"
                >
                  <ChartPie size={12} /> {t.workspace.viewStats}
                </Link>
              )}
              <div className="mt-3">
                <div className="mb-1 flex justify-between text-[11px] text-foreground-faint">
                  <span>{t.workspace.progress}</span>
                  <span>
                    {completedCount}/{total}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-surface-subtle">
                  <div
                    className="h-full rounded-full bg-accent transition-all duration-500"
                    style={{ width: `${(completedCount / Math.max(total, 1)) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <nav aria-label={t.workspace.tocAria} className="space-y-0.5">
              {course.sections.map((s, idx) => {
                const isActive = s.id === active.id;
                const isDone = completed.has(s.id);
                const Icon = KIND_ICONS[s.kind];
                const label = localizedSectionTitle(s, locale, t.sectionKinds);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => goTo(s.id)}
                    className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-colors ${
                      isActive
                        ? "bg-accent-soft font-medium text-accent"
                        : "text-foreground-muted hover:bg-surface-subtle"
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 size={13} className="shrink-0 text-success" />
                    ) : (
                      <Circle size={13} className="shrink-0 opacity-40" />
                    )}
                    <Icon size={13} className="shrink-0 opacity-70" />
                    <span className="min-w-0 flex-1 truncate">
                      {idx + 1}. {label}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* prerequisites */}
            {course.prerequisites.length > 0 && (
              <div className="vml-card mt-3 p-3">
                <div className="mb-1.5 text-[11px] font-medium text-foreground-faint">
                  {t.workspace.prereqTitle}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {course.prerequisites.map((p) => {
                    const pre = getCourse(p);
                    if (pre) {
                      return (
                        <Link
                          key={p}
                          href={`/courses/${p}`}
                          className="rounded-full border border-border px-2.5 py-0.5 text-[11px] text-foreground-muted transition-colors hover:border-accent/40 hover:text-accent"
                        >
                          {localizedCourse(pre, locale).name}
                        </Link>
                      );
                    }
                    const node = getNode(p);
                    return (
                      <span
                        key={p}
                        className="rounded-full border border-border px-2.5 py-0.5 text-[11px] text-foreground-faint"
                      >
                        {node ? localizedNode(node, locale).name : p}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Center: content */}
        <article className="min-w-0">
          {resumedFrom && resumedFrom === activeId && (
            <div className="vml-fade-in mb-4 flex flex-wrap items-center gap-2 rounded-2xl border border-accent/25 bg-accent-soft/60 px-4 py-2.5 text-xs text-foreground">
              <History size={14} className="shrink-0 text-accent" />
              <span className="font-medium">{t.workspace.resumedNote}</span>
              <button
                type="button"
                onClick={() => {
                  setActiveId(firstId);
                  setResumedFrom(null);
                }}
                className="ml-auto rounded-full border border-accent/30 bg-surface px-3 py-1 font-medium text-accent transition-colors hover:bg-accent-soft"
              >
                {t.workspace.backToStart}
              </button>
              <button
                type="button"
                onClick={() => setResumedFrom(null)}
                aria-label="Dismiss"
                className="rounded-full p-1 text-foreground-faint transition-colors hover:bg-surface hover:text-foreground"
              >
                <X size={13} />
              </button>
            </div>
          )}
          <div className="vml-card p-5 sm:p-8">
            {/* Section switcher for mobile: labelled chips, scrollable */}
            <div className="mb-5 lg:hidden">
              <div className="mb-1.5 flex items-center justify-between text-[11px] text-foreground-faint">
                <span>{t.workspace.progress}</span>
                <span>
                  {completedCount}/{total}
                </span>
              </div>
              <div className="h-1 w-full overflow-hidden rounded-full bg-surface-subtle">
                <div
                  className="h-full rounded-full bg-accent transition-all duration-500"
                  style={{ width: `${(completedCount / Math.max(total, 1)) * 100}%` }}
                />
              </div>
              <div
                ref={chipStripRef}
                className="vml-chip-strip mt-3"
                role="tablist"
                aria-label={t.workspace.tocAria}
              >
                {course.sections.map((s, idx) => {
                  const isActive = s.id === active.id;
                  const isDone = completed.has(s.id);
                  const label = localizedSectionTitle(s, locale, t.sectionKinds);
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => goTo(s.id)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors ${
                        isActive
                          ? "border-accent bg-accent-soft font-medium text-accent"
                          : "border-border text-foreground-muted"
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 size={12} className="text-success" />
                      ) : (
                        <span className="font-mono text-[10px] opacity-60">{idx + 1}</span>
                      )}
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mb-4 flex flex-wrap items-center gap-2 text-[11px] font-medium uppercase tracking-wide text-foreground-faint">
              <span className="rounded-full bg-accent-soft px-2.5 py-0.5 normal-case text-accent">
                {t.sectionKinds[active.kind]}
              </span>
              <span>
                {t.workspace.chapterOf(activeIndex + 1, total)}
              </span>
            </div>
            <h1 className="font-display mb-6 text-2xl font-semibold tracking-tight sm:text-[28px]">
              {activeTitle}
            </h1>

            {/* Body */}
            {active.markdown && (
              <div key={locale} className="vml-fade-in">
                <MathMarkdown>{active.markdown}</MathMarkdown>
              </div>
            )}

            {active.items && (
              <div key={locale} className="vml-fade-in space-y-3">
                {active.items.map((item, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <div className="min-w-0 flex-1">
                      <MathMarkdown>{item}</MathMarkdown>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {active.kind === "experiment" && active.widget && (
              <div className="mt-5">
                <MobileLabNotice />
                <Widget id={active.widget} />
              </div>
            )}

            {active.kind === "check" && active.quiz && (
              <Quiz
                quiz={active.quiz}
                onResult={(correct, qTotal) => {
                  setProgress(recordQuizResult(course.slug, correct, qTotal));
                }}
              />
            )}

            {active.kind === "related" && active.relatedCourses && (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {active.relatedCourses.map((slug) => {
                  const c = getCourse(slug);
                  if (!c) return null;
                  const cLoc = localizedCourse(c, locale);
                  return (
                    <Link
                      key={slug}
                      href={`/courses/${slug}`}
                      className="vml-card vml-card-hover group flex items-center justify-between px-4 py-3"
                    >
                      <div>
                        {locale === "zh" && (
                          <div className="text-[11px] text-foreground-faint">
                            {c.titleZh}
                          </div>
                        )}
                        <div className="text-sm font-medium group-hover:text-accent">
                          {cLoc.name}
                        </div>
                      </div>
                      <ArrowRight
                        size={15}
                        className="text-foreground-faint group-hover:text-accent"
                      />
                    </Link>
                  );
                })}
              </div>
            )}

            {active.kind === "related" && active.relatedNodes && (
              <div className="mt-5">
                <div className="mb-2 text-xs font-medium text-foreground-muted">
                  {t.workspace.relatedNodes}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {active.relatedNodes.map((nid) => {
                    const n = getNode(nid);
                    if (!n) return null;
                    const nLoc = localizedNode(n, locale);
                    return (
                      <span
                        key={nid}
                        className="rounded-full border border-border bg-surface-subtle px-2.5 py-1 text-[11px] text-foreground-muted"
                        title={nLoc.desc}
                      >
                        {nLoc.name}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Done / nav */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
              <button
                type="button"
                onClick={completeCurrent}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  completed.has(active.id)
                    ? "bg-success-soft text-success"
                    : "border border-border text-foreground-muted hover:border-border-strong"
                }`}
              >
                <CheckCircle2 size={13} />
                {completed.has(active.id) ? t.workspace.markedDone : t.workspace.markDone}
              </button>
              <div className="flex gap-2">
                {prev && (
                  <button
                    type="button"
                    onClick={() => goTo(prev.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-border px-3.5 py-1.5 text-xs text-foreground-muted transition-colors hover:border-border-strong hover:text-foreground"
                  >
                    <ArrowLeft size={13} /> {t.workspace.prev}
                  </button>
                )}
                {next && (
                  <button
                    type="button"
                    onClick={() => goTo(next.id)}
                    className="vml-pill vml-pill-primary px-4 py-1.5 text-xs"
                  >
                    {t.workspace.next} <ArrowRight size={13} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Course footer nav */}
          <div className="mt-4 flex items-center justify-between text-xs text-foreground-faint">
            <Link href="/courses" className="transition-colors hover:text-accent">
              ← {t.common.backToCourses}
            </Link>
            <Link href="/lab" className="transition-colors hover:text-accent">
              {t.common.toLab} →
            </Link>
          </div>
        </article>

        {/* Right: AI Tutor (desktop) */}
        <aside className="hidden lg:block">
          <div className="sticky top-[80px] h-[calc(100vh-104px)] overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-sm)]">
            <TutorPanel
              compact
              conversationId={`course-${course.slug}`}
              context={tutorContext}
              courseExcerpt={buildExcerpt(active)}
              suggestions={tutorSuggestions}
            />
          </div>
        </aside>
      </div>

      {/* Mobile tutor FAB — page container reserves bottom padding so nothing
          is ever trapped underneath it */}
      <div className="vml-safe-right fixed bottom-5 right-5 z-30 lg:hidden">
        <button
          type="button"
          onClick={() => setTutorOpenMobile(true)}
          className="vml-pill vml-pill-primary px-4 py-2.5 text-sm shadow-[var(--shadow-lg)]"
        >
          <Sparkles size={15} /> {t.workspace.openTutor}
        </button>
      </div>
      {tutorOpenMobile && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-black/30 lg:hidden"
          onClick={() => setTutorOpenMobile(false)}
        >
          <div
            className="flex h-full w-full max-w-md flex-col bg-surface"
            onClick={(e) => e.stopPropagation()}
          >
            <TutorPanel
              compact
              conversationId={`course-${course.slug}`}
              context={tutorContext}
              courseExcerpt={buildExcerpt(active)}
              suggestions={tutorSuggestions}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function buildExcerpt(section: CourseSection): string {
  const parts: string[] = [];
  if (section.markdown) parts.push(section.markdown);
  if (section.items) parts.push(section.items.join("\n"));
  return parts.join("\n");
}

function Quiz({
  quiz,
  onResult,
}: {
  quiz: QuizQuestion[];
  onResult: (correct: number, total: number) => void;
}) {
  const { t }: { t: UICopy } = { t: useLocale().t };
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const correct = useMemo(() => {
    let c = 0;
    for (const q of quiz) {
      if (answers[q.id] === q.correctIndex) c++;
    }
    return c;
  }, [answers, quiz]);

  const allAnswered = quiz.every((q) => answers[q.id] !== undefined);

  const submit = () => {
    setSubmitted(true);
    onResult(correct, quiz.length);
  };

  const retry = () => {
    setAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="space-y-6">
      {quiz.map((q, qi) => {
        const isRight = answers[q.id] === q.correctIndex;
        return (
          <div
            key={q.id}
            className="rounded-2xl border border-border bg-surface-subtle/30 p-4"
          >
            <div className="mb-3 flex items-start gap-2 text-sm font-medium">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[11px] font-semibold text-accent">
                {qi + 1}
              </span>
              <span>{q.question}</span>
            </div>
            <div className="space-y-1.5">
              {q.options.map((opt, oi) => {
                const chosen = answers[q.id] === oi;
                const isCorrect = oi === q.correctIndex;
                let cls =
                  "border-border bg-surface hover:border-border-strong text-foreground";
                if (submitted) {
                  if (isCorrect) cls = "border-success/50 bg-success-soft text-foreground";
                  else if (chosen) cls = "border-danger/40 bg-danger-soft text-foreground";
                  else cls = "border-border bg-surface text-foreground-faint";
                } else if (chosen) {
                  cls = "border-accent bg-accent-soft text-foreground";
                }
                return (
                  <button
                    key={oi}
                    type="button"
                    disabled={submitted}
                    onClick={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                    className={`flex w-full items-start gap-2.5 rounded-xl border px-3 py-2 text-left text-sm transition-colors ${cls}`}
                  >
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-current text-[10px]">
                      {String.fromCharCode(65 + oi)}
                    </span>
                    <span className="flex-1">{opt}</span>
                  </button>
                );
              })}
            </div>
            {submitted && (
              <div
                className={`mt-3 flex items-start gap-2 rounded-xl px-3 py-2 text-xs leading-relaxed ${
                  isRight ? "bg-success-soft text-success" : "bg-danger-soft text-danger"
                }`}
              >
                {isRight ? (
                  <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
                ) : (
                  <XCircle size={14} className="mt-0.5 shrink-0" />
                )}
                <span className="text-foreground">
                  {isRight ? `${t.workspace.correct}. ` : `${t.workspace.wrong}. `}
                  {q.explanation}
                </span>
              </div>
            )}
          </div>
        );
      })}

      <div className="flex flex-wrap items-center gap-3">
        {!submitted ? (
          <button
            type="button"
            disabled={!allAnswered}
            onClick={submit}
            className="vml-pill vml-pill-primary px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
          >
            {t.workspace.submit}
          </button>
        ) : (
          <>
            <div className="font-display text-sm font-semibold">
              {t.workspace.score(correct, quiz.length)}
            </div>
            <button
              type="button"
              onClick={retry}
              className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs text-foreground-muted hover:border-border-strong"
            >
              <RotateCcw size={13} /> {t.workspace.resetAnswers}
            </button>
          </>
        )}
        {!allAnswered && !submitted && (
          <span className="text-xs text-foreground-faint">{t.workspace.notAnswered}</span>
        )}
      </div>
    </div>
  );
}

/* re-export for any external type consumers */
export type { Locale };
