"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Clock, FlaskConical } from "lucide-react";
import { COURSES } from "@/content";
import { MODULES } from "@/lib/knowledge";
import { useLocale } from "@/lib/i18n/provider";
import { localizedCourse, localizedModule } from "@/lib/i18n/select";
import { Reveal } from "@/components/ui/Reveal";
import { loadProgress, type ProgressMap } from "@/lib/storage";

export function CoursesContent() {
  const { locale, t } = useLocale();
  const [progress, setProgress] = useState<ProgressMap>({});

  useEffect(() => {
    const raf = requestAnimationFrame(() => setProgress(loadProgress()));
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <Reveal>
        <div className="mb-9">
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {t.courses.title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-foreground-muted">
            {t.courses.lead} {t.courses.startWith}{" "}
            <Link
              href="/courses/linear-regression"
              className="font-medium text-accent hover:underline"
            >
              Linear Regression
            </Link>{" "}
            {t.courses.startWithMid}
          </p>
        </div>
      </Reveal>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {COURSES.map((course, i) => {
          const mod = MODULES.find((m) => m.id === course.moduleId);
          const loc = localizedCourse(course, locale);
          const modLoc = mod ? localizedModule(mod, locale) : null;
          const done = progress[course.slug]?.completedSections.filter((id) =>
            course.sections.some((s) => s.id === id)
          ).length ?? 0;
          const totalSections = course.sections.length;
          const started = done > 0;
          const finishedAll = done >= totalSections;
          return (
            <Reveal key={course.slug} delay={(i % 3) * 70} className="h-full">
              <Link
                href={`/courses/${course.slug}`}
                className="vml-card vml-card-hover group flex h-full flex-col p-5"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-2xl text-base font-semibold text-white transition-transform duration-300 group-hover:scale-110"
                    style={{ backgroundColor: course.accent }}
                  >
                    {course.glyph}
                  </span>
                  <span className="rounded-full bg-surface-subtle px-2.5 py-1 text-[10px] font-medium text-foreground-muted">
                    {t.common.difficulty[course.difficulty]}
                  </span>
                </div>
                <div className="text-[11px] font-medium" style={{ color: course.accent }}>
                  {modLoc?.name}
                </div>
                <h2 className="font-display mt-0.5 text-[15px] font-semibold transition-colors group-hover:text-accent">
                  {loc.name}
                </h2>
                {locale === "zh" && (
                  <div className="text-xs text-foreground-faint">{course.titleZh}</div>
                )}
                <p className="mt-2 flex-1 text-xs leading-relaxed text-foreground-muted">
                  {loc.tag}
                </p>
                {started && (
                  <div className="mt-3 flex items-center gap-2">
                    <div className="h-1 flex-1 overflow-hidden rounded-full bg-surface-subtle">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(done / totalSections) * 100}%`,
                          backgroundColor: finishedAll ? "#188038" : course.accent,
                        }}
                      />
                    </div>
                    <span
                      className={`shrink-0 text-[10px] font-medium ${
                        finishedAll ? "text-success" : "text-accent"
                      }`}
                    >
                      {finishedAll ? t.common.completed : t.common.inProgress}
                    </span>
                  </div>
                )}
                <div className="mt-4 flex items-center gap-4 text-[11px] text-foreground-faint">
                  <span className="inline-flex items-center gap-1">
                    <Clock size={12} /> {course.estimatedMinutes} {t.common.minutes}
                  </span>
                  {course.widgets.length > 0 && (
                    <span className="inline-flex items-center gap-1">
                      <FlaskConical size={12} /> {course.widgets.length}{" "}
                      {locale === "en"
                        ? course.widgets.length === 1
                          ? "experiment"
                          : "experiments"
                        : t.common.experimentsCount}
                    </span>
                  )}
                  <span className="ml-auto inline-flex items-center gap-1 text-accent opacity-100 transition-opacity lg:opacity-0 lg:group-hover:opacity-100">
                    {started ? t.common.continue : t.common.enterCourse} <ArrowRight size={12} />
                  </span>
                </div>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </div>
  );
}
