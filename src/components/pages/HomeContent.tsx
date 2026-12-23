"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  FlaskConical,
  MessageSquareText,
  Sparkles,
  Network,
  Layers,
  TrendingUp,
  Waypoints,
  History,
} from "lucide-react";
import { COURSES, EXPERIMENTS } from "@/content";
import { MODULES, KNOWLEDGE_NODES } from "@/lib/knowledge";
import { useLocale } from "@/lib/i18n/provider";
import {
  localizedCourse,
  localizedExperiment,
  localizedModule,
} from "@/lib/i18n/select";
import { Reveal } from "@/components/ui/Reveal";
import { HeroGraphic } from "@/components/pages/HeroGraphic";
import { resumeSection, loadProgress, type ProgressMap } from "@/lib/storage";

const PATH_NOTES: Record<string, { zh: string; en: string }> = {
  "linear-regression": { zh: "从拟合与梯度下降开始", en: "Start with fitting and gradient descent" },
  "logistic-regression": { zh: "把线性模型变成概率分类器", en: "Turn a linear model into a probability classifier" },
  "neural-network": { zh: "用非线性堆叠拟合复杂边界", en: "Stack non-linearity to fit complex boundaries" },
  "backpropagation": { zh: "理解网络如何学习", en: "Understand how networks learn" },
  "transformer": { zh: "进入现代 AI 的核心机制", en: "Enter the core mechanism of modern AI" },
};

const LEARNING_PATH = Object.keys(PATH_NOTES);

const PILLAR_ICONS = [BookOpen, FlaskConical, MessageSquareText];
const EXPERIMENT_ICONS: Record<string, typeof TrendingUp> = {
  "gradient-descent": TrendingUp,
  "nn-playground": Network,
  attention: Layers,
};

export function HomeContent() {
  const { locale, t } = useLocale();
  const featuredExperiments = EXPERIMENTS.slice(0, 3);
  const pathCourses = LEARNING_PATH.map((slug) => ({
    slug,
    note: PATH_NOTES[slug],
    course: COURSES.find((c) => c.slug === slug)!,
  }));
  const covered = KNOWLEDGE_NODES.filter((n) => n.courseSlug).length;

  const [progress, setProgress] = useState<ProgressMap>({});
  useEffect(() => {
    const raf = requestAnimationFrame(() => setProgress(loadProgress()));
    return () => cancelAnimationFrame(raf);
  }, []);
  const resume = useMemo(() => {
    let best: { slug: string; sectionId: string; at: number } | null = null;
    for (const course of COURSES) {
      const p = progress[course.slug];
      if (!p?.lastSectionId || p.completedSections.length >= course.sections.length) continue;
      const sectionId = resumeSection(progress, course.slug, course.sections.map((s) => s.id));
      if (!sectionId) continue;
      if (!best || p.updatedAt > best.at) best = { slug: course.slug, sectionId, at: p.updatedAt };
    }
    return best;
  }, [progress]);
  const resumeCourse = resume ? COURSES.find((c) => c.slug === resume.slug) : undefined;

  return (
    <div>
      {/* Hero */}
      <section className="vml-grid-bg border-b border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
            <div>
              <Reveal>
                <div className="vml-elev-1 mb-5 inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-foreground-muted">
                  <Sparkles size={12} className="text-accent" />
                  {t.home.badge}
                </div>
              </Reveal>
              <Reveal delay={70}>
                <h1 className="font-display text-[34px] font-semibold leading-[1.12] tracking-tight sm:text-[52px]">
                  {locale === "en" ? (
                    <>
                      {t.home.titleLead}
                      <span className="text-accent">{t.home.titleA}</span>,{" "}
                      <span className="text-viz-violet">{t.home.titleB}</span>
                      {t.home.titleTail}
                    </>
                  ) : (
                    <>
                      {t.home.titleLead}
                      <span className="whitespace-nowrap text-accent">{t.home.titleA}</span>
                      {t.home.titleMid}
                      <span className="whitespace-nowrap text-viz-violet">{t.home.titleB}</span>
                      <span className="whitespace-nowrap">{t.home.titleTail}</span>
                    </>
                  )}
                </h1>
              </Reveal>
              <Reveal delay={140}>
                <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-foreground-muted">
                  {t.home.intro}
                </p>
              </Reveal>
              <Reveal delay={210}>
                <div className="mt-8 flex flex-wrap gap-3">
                  {resume && resumeCourse ? (
                    <Link
                      href={`/courses/${resume.slug}`}
                      className="vml-pill vml-pill-primary px-5 py-2.5 text-sm"
                    >
                      <History size={15} />{" "}
                      {t.progress.resumeCta(localizedCourse(resumeCourse, locale).name)}{" "}
                      <ArrowRight size={15} />
                    </Link>
                  ) : (
                    <Link
                      href="/courses/linear-regression"
                      className="vml-pill vml-pill-primary px-5 py-2.5 text-sm"
                    >
                      {t.home.ctaStart} <ArrowRight size={15} />
                    </Link>
                  )}
                  <Link
                    href="/lab"
                    className="vml-pill vml-pill-outline px-5 py-2.5 text-sm"
                  >
                    <FlaskConical size={15} /> {t.home.ctaLab}
                  </Link>
                </div>
              </Reveal>
            </div>

            <Reveal delay={160} className="relative">
              <HeroGraphic caption={t.home.heroCaption} />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Three pillars */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-3">
          {t.home.pillars.map((p, i) => {
            const Icon = PILLAR_ICONS[i];
            return (
              <Reveal key={p.title} delay={i * 90}>
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                  <Icon size={18} />
                </div>
                <h3 className="font-display text-[15px] font-semibold">
                  {locale === "en" ? p.title : p.titleZh}
                </h3>
                <div className="text-xs font-medium text-foreground-faint">
                  {locale === "zh" ? p.title : null}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-foreground-muted">
                  {p.body}
                </p>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Featured experiments */}
      <section className="border-y border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <Reveal>
            <div className="mb-7 flex items-end justify-between">
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-tight">
                  {t.home.labSection}
                </h2>
                <p className="mt-1.5 text-sm text-foreground-muted">
                  {t.home.labSectionDesc}
                </p>
              </div>
              <Link
                href="/lab"
                className="hidden items-center gap-1 text-sm font-medium text-accent hover:underline sm:inline-flex"
              >
                {t.home.allExperiments} <ArrowRight size={14} />
              </Link>
            </div>
          </Reveal>
          <div className="grid gap-4 md:grid-cols-3">
            {featuredExperiments.map((exp, i) => {
              const loc = localizedExperiment(exp, locale);
              const Icon = EXPERIMENT_ICONS[exp.id] ?? FlaskConical;
              return (
                <Reveal key={exp.id} delay={i * 90} className="h-full">
                  <Link
                    href={`/lab?exp=${exp.id}`}
                    className="vml-card vml-card-hover group relative block h-full overflow-hidden p-5"
                  >
                    <div className="vml-shimmer pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent transition-transform duration-300 group-hover:scale-110">
                      <Icon size={16} />
                    </div>
                    <div className="text-xs text-foreground-faint">
                      {locale === "en" ? exp.titleZh : exp.title}
                    </div>
                    <h3 className="font-display mt-0.5 text-[15px] font-semibold transition-colors group-hover:text-accent">
                      {loc.name}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-foreground-muted">
                      {loc.desc}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-accent">
                      {t.common.viewExperiment}
                      <ArrowRight
                        size={12}
                        className="transition-transform group-hover:translate-x-0.5"
                      />
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Learning path */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <Reveal>
          <div className="mb-7 flex items-start gap-2">
            <Waypoints size={18} className="mt-1 shrink-0 text-accent" />
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight">
                {t.home.pathSection}
              </h2>
              <p className="mt-1.5 text-sm text-foreground-muted">
                {t.home.pathSectionDesc}
              </p>
            </div>
          </div>
        </Reveal>
        <div className="grid gap-3 md:grid-cols-5">
          {pathCourses.map(({ slug, note, course }, i) => {
            const loc = localizedCourse(course, locale);
            return (
              <Reveal key={slug} delay={i * 70} className="h-full">
                <Link
                  href={`/courses/${course.slug}`}
                  className="vml-card vml-card-hover group relative block h-full p-4"
                >
                  {i < pathCourses.length - 1 && (
                    <span className="absolute -right-2 top-1/2 hidden h-px w-4 bg-border md:block" />
                  )}
                  <div className="mb-2 flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-soft text-[11px] font-semibold text-accent">
                      {i + 1}
                    </span>
                    <span className="text-base text-foreground-faint">{course.glyph}</span>
                  </div>
                  <div className="font-display text-sm font-semibold leading-tight transition-colors group-hover:text-accent">
                    {loc.name}
                  </div>
                  {locale === "zh" && (
                    <div className="mt-0.5 text-[11px] text-foreground-faint">
                      {course.title}
                    </div>
                  )}
                  <p className="mt-2 text-[11px] leading-relaxed text-foreground-muted">
                    {locale === "en" ? note.en : note.zh}
                  </p>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Knowledge map preview */}
      <section className="border-t border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <Reveal>
            <div className="mb-7 flex items-end justify-between">
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-tight">
                  {t.home.knowledgeSection}
                </h2>
                <p className="mt-1.5 text-sm text-foreground-muted">
                  {t.home.knowledgeSectionDesc}
                </p>
              </div>
              <Link
                href="/knowledge"
                className="hidden items-center gap-1 text-sm font-medium text-accent hover:underline sm:inline-flex"
              >
                {t.home.viewKnowledge} <ArrowRight size={14} />
              </Link>
            </div>
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((m, i) => {
              const loc = localizedModule(m, locale);
              const total = KNOWLEDGE_NODES.filter((n) => n.moduleId === m.id).length;
              const done = KNOWLEDGE_NODES.filter(
                (n) => n.moduleId === m.id && n.courseSlug
              ).length;
              return (
                <Reveal key={m.id} delay={(i % 3) * 80} className="h-full">
                  <Link
                    href={`/knowledge#${m.id}`}
                    className="vml-card vml-card-hover group block h-full p-4"
                  >
                    <div className="mb-1.5 flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: m.color }}
                      />
                      <span className="text-[11px] font-medium text-foreground-faint">
                        {t.knowledge.moduleLabel} {String(m.order).padStart(2, "0")}
                      </span>
                      {done < total && (
                        <span className="ml-auto text-[11px] text-foreground-faint">
                          {t.common.moduleProgress(done, total)}
                        </span>
                      )}
                    </div>
                    <div className="font-display text-sm font-semibold transition-colors group-hover:text-accent">
                      {loc.name}
                    </div>
                    {locale === "zh" && (
                      <div className="text-[11px] text-foreground-faint">{m.title}</div>
                    )}
                    <p className="mt-1.5 text-[11px] leading-relaxed text-foreground-muted">
                      {loc.desc}
                    </p>
                    <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-surface-subtle">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${(done / Math.max(total, 1)) * 100}%`,
                          backgroundColor: m.color,
                        }}
                      />
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
          <p className="mt-5 text-center text-xs text-foreground-faint">
            {covered === KNOWLEDGE_NODES.length
              ? t.knowledge.allCovered(KNOWLEDGE_NODES.length)
              : t.home.nodesCovered(covered, KNOWLEDGE_NODES.length)}
          </p>
        </div>
      </section>
    </div>
  );
}
