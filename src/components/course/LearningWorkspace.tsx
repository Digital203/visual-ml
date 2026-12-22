"use client";

import { useMemo, useState } from "react";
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
  XCircle,
  RotateCcw,
} from "lucide-react";
import type { Course, CourseSection, QuizQuestion } from "@/lib/types";
import { MathMarkdown } from "@/components/MathMarkdown";
import { Widget } from "@/components/widgets/WidgetRegistry";
import { TutorPanel } from "@/components/tutor/TutorPanel";
import {
  loadProgress,
  markSectionComplete,
  recordQuizResult,
  type ProgressMap,
} from "@/lib/storage";
import { MODULES, getNode } from "@/lib/knowledge";
import { getCourse } from "@/content";

const KIND_META: Record<
  CourseSection["kind"],
  { label: string; icon: React.ComponentType<{ size?: number; className?: string }> }
> = {
  objectives: { label: "学习目标", icon: ListChecks },
  motivation: { label: "Motivation", icon: Lightbulb },
  intuition: { label: "Intuition", icon: BookOpen },
  concepts: { label: "Core Concepts", icon: BookOpen },
  math: { label: "Mathematics", icon: BookOpen },
  visual: { label: "Visual Explanation", icon: BookOpen },
  experiment: { label: "Interactive Experiment", icon: FlaskConical },
  code: { label: "Python Implementation", icon: Code2 },
  applications: { label: "Applications", icon: Lightbulb },
  check: { label: "Knowledge Check", icon: ListChecks },
  summary: { label: "Summary", icon: BookOpen },
  related: { label: "Related", icon: Link2 },
};

export function LearningWorkspace({
  course,
  initialSectionId,
}: {
  course: Course;
  initialSectionId?: string;
}) {
  const [activeId, setActiveId] = useState<string>(
    initialSectionId ?? course.sections[0]?.id ?? ""
  );
  const [progress, setProgress] = useState<ProgressMap>(() => loadProgress());
  const [tutorOpenMobile, setTutorOpenMobile] = useState(false);

  const activeIndex = Math.max(
    0,
    course.sections.findIndex((s) => s.id === activeId)
  );
  const active = course.sections[activeIndex] ?? course.sections[0];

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

  const module_ = MODULES.find((m) => m.id === course.moduleId);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-5 sm:px-6">
      {/* Breadcrumb */}
      <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-foreground-faint">
        <Link href="/courses" className="hover:text-foreground">
          课程
        </Link>
        <span>/</span>
        <span>{module_?.titleZh}</span>
        <span>/</span>
        <span className="text-foreground-muted">{course.titleZh}</span>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[240px_minmax(0,1fr)_360px]">
        {/* Left: course nav */}
        <aside className="hidden lg:block">
          <div className="sticky top-[72px] max-h-[calc(100vh-96px)] overflow-y-auto pr-1 thin-scroll">
            <div className="mb-3 rounded-lg border border-border bg-surface p-3">
              <div className="text-[11px] font-medium text-foreground-faint">
                {course.titleZh}
              </div>
              <div className="mt-0.5 text-sm font-semibold leading-snug">
                {course.title}
              </div>
              <div className="mt-2.5">
                <div className="mb-1 flex justify-between text-[11px] text-foreground-faint">
                  <span>学习进度</span>
                  <span>
                    {completedCount}/{total}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-surface-subtle">
                  <div
                    className="h-full rounded-full bg-accent transition-all"
                    style={{ width: `${(completedCount / Math.max(total, 1)) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <nav aria-label="章节目录" className="space-y-0.5">
              {course.sections.map((s, idx) => {
                const isActive = s.id === active.id;
                const isDone = completed.has(s.id);
                const Icon = KIND_META[s.kind].icon;
                const label = s.title.split("·")[0].trim();
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => goTo(s.id)}
                    className={`flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs transition-colors ${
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
              <div className="mt-3 rounded-lg border border-border bg-surface p-3">
                <div className="mb-1.5 text-[11px] font-medium text-foreground-faint">
                  先修建议
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {course.prerequisites.map((p) => {
                    const pre = getCourse(p);
                    if (pre) {
                      return (
                        <Link
                          key={p}
                          href={`/courses/${p}`}
                          className="rounded border border-border px-2 py-0.5 text-[11px] text-foreground-muted hover:border-accent/40 hover:text-accent"
                        >
                          {pre.titleZh}
                        </Link>
                      );
                    }
                    const node = getNode(p);
                    return (
                      <span
                        key={p}
                        className="rounded border border-border px-2 py-0.5 text-[11px] text-foreground-faint"
                      >
                        {node?.titleZh ?? p}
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
          <div className="rounded-xl border border-border bg-surface p-5 sm:p-7">
            {/* Section tabs for mobile */}
            <div className="mb-5 flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
              {course.sections.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => goTo(s.id)}
                  className={`shrink-0 rounded-md border px-2.5 py-1 text-[11px] ${
                    s.id === active.id
                      ? "border-accent bg-accent-soft text-accent"
                      : "border-border text-foreground-muted"
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>

            <div className="mb-4 flex items-center gap-2 text-[11px] font-medium uppercase tracking-wide text-foreground-faint">
              <span>{KIND_META[active.kind].label}</span>
              <span>·</span>
              <span>
                {activeIndex + 1} / {total}
              </span>
            </div>
            <h1 className="mb-5 text-xl font-semibold tracking-tight sm:text-2xl">
              {active.title}
            </h1>

            {/* Body */}
            {active.markdown && <MathMarkdown>{active.markdown}</MathMarkdown>}

            {active.items && (
              <div className="space-y-2.5">
                {active.items.map((item, i) => (
                  <div key={i} className="flex gap-2.5">
                    <div className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <div className="min-w-0 flex-1">
                      <MathMarkdown>{item}</MathMarkdown>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {active.kind === "experiment" && active.widget && (
              <div className="mt-5">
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
                  return (
                    <Link
                      key={slug}
                      href={`/courses/${slug}`}
                      className="group flex items-center justify-between rounded-lg border border-border bg-surface-subtle/40 px-4 py-3 transition-colors hover:border-accent/40 hover:bg-accent-soft"
                    >
                      <div>
                        <div className="text-[11px] text-foreground-faint">
                          {c.titleZh}
                        </div>
                        <div className="text-sm font-medium group-hover:text-accent">
                          {c.title}
                        </div>
                      </div>
                      <ArrowRight size={15} className="text-foreground-faint group-hover:text-accent" />
                    </Link>
                  );
                })}
              </div>
            )}

            {active.kind === "related" && active.relatedNodes && (
              <div className="mt-5">
                <div className="mb-2 text-xs font-medium text-foreground-muted">
                  相关知识点
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {active.relatedNodes.map((nid) => {
                    const n = getNode(nid);
                    if (!n) return null;
                    return (
                      <span
                        key={nid}
                        className="rounded-full border border-border bg-surface-subtle px-2.5 py-1 text-[11px] text-foreground-muted"
                        title={n.summary}
                      >
                        {n.titleZh} · {n.title}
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
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  completed.has(active.id)
                    ? "bg-success-soft text-success"
                    : "border border-border text-foreground-muted hover:border-border-strong"
                }`}
              >
                <CheckCircle2 size={13} />
                {completed.has(active.id) ? "本节已完成" : "标记本节为已完成"}
              </button>
              <div className="flex gap-2">
                {prev && (
                  <button
                    type="button"
                    onClick={() => goTo(prev.id)}
                    className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-xs text-foreground-muted hover:border-border-strong"
                  >
                    <ArrowLeft size={13} /> 上一节
                  </button>
                )}
                {next && (
                  <button
                    type="button"
                    onClick={() => goTo(next.id)}
                    className="inline-flex items-center gap-1 rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent-hover"
                  >
                    下一节 <ArrowRight size={13} />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Course footer nav to other courses */}
          <div className="mt-4 flex items-center justify-between text-xs text-foreground-faint">
            <Link href="/courses" className="hover:text-foreground">
              ← 返回全部课程
            </Link>
            <Link href="/lab" className="hover:text-foreground">
              前往交互实验室 →
            </Link>
          </div>
        </article>

        {/* Right: AI Tutor (desktop) */}
        <aside className="hidden lg:block">
          <div className="sticky top-[72px] h-[calc(100vh-96px)] overflow-hidden rounded-xl border border-border bg-surface">
            <TutorPanel
              compact
              conversationId={`course-${course.slug}`}
              context={{
                courseSlug: course.slug,
                courseTitle: course.titleZh,
                chapterId: active.id,
                chapterTitle: active.title,
                concept: active.title,
                visualDescription:
                  active.kind === "experiment"
                    ? `${active.title} 交互实验，用户可以调整参数并实时观察可视化变化。`
                    : undefined,
              }}
              courseExcerpt={buildExcerpt(active)}
              suggestions={[
                "这个公式的每一部分是什么意思？",
                "能不能用一个直觉类比解释？",
                "这和前面学的内容有什么联系？",
              ]}
            />
          </div>
        </aside>
      </div>

      {/* Mobile tutor floating button */}
      <button
        type="button"
        onClick={() => setTutorOpenMobile(true)}
        className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2.5 text-sm font-medium text-white shadow-lg lg:hidden"
      >
        AI Tutor
      </button>
      {tutorOpenMobile && (
        <div className="fixed inset-0 z-40 flex justify-end bg-black/30 lg:hidden" onClick={() => setTutorOpenMobile(false)}>
          <div
            className="flex h-full w-full max-w-md flex-col bg-surface"
            onClick={(e) => e.stopPropagation()}
          >
            <TutorPanel
              compact
              conversationId={`course-${course.slug}`}
              context={{
                courseSlug: course.slug,
                courseTitle: course.titleZh,
                chapterId: active.id,
                chapterTitle: active.title,
              }}
              courseExcerpt={buildExcerpt(active)}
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
      {quiz.map((q, qi) => (
        <div key={q.id} className="rounded-lg border border-border bg-surface-subtle/30 p-4">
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
                  className={`flex w-full items-start gap-2.5 rounded-md border px-3 py-2 text-left text-sm transition-colors ${cls}`}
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
              className={`mt-3 flex items-start gap-2 rounded-md px-3 py-2 text-xs leading-relaxed ${
                answers[q.id] === q.correctIndex
                  ? "bg-success-soft text-success"
                  : "bg-danger-soft text-danger"
              }`}
            >
              {answers[q.id] === q.correctIndex ? (
                <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
              ) : (
                <XCircle size={14} className="mt-0.5 shrink-0" />
              )}
              <span className="text-foreground">
                {answers[q.id] === q.correctIndex ? "回答正确。" : "回答错误。"}
                {q.explanation}
              </span>
            </div>
          )}
        </div>
      ))}

      <div className="flex flex-wrap items-center gap-3">
        {!submitted ? (
          <button
            type="button"
            disabled={!allAnswered}
            onClick={submit}
            className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-40"
          >
            提交答案
          </button>
        ) : (
          <>
            <div className="text-sm font-medium">
              得分：{correct} / {quiz.length}
            </div>
            <button
              type="button"
              onClick={retry}
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs text-foreground-muted hover:border-border-strong"
            >
              <RotateCcw size={13} /> 重新作答
            </button>
          </>
        )}
        {!allAnswered && !submitted && (
          <span className="text-xs text-foreground-faint">
            还有题目未作答
          </span>
        )}
      </div>
    </div>
  );
}
