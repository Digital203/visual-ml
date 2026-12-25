"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { ArrowRight, FlaskConical, HelpCircle } from "lucide-react";
import { EXPERIMENTS, getCourse } from "@/content";
import { Widget } from "@/components/widgets/WidgetRegistry";
import { MobileLabNotice } from "@/components/ui/MobileLabNotice";
import { useLocale } from "@/lib/i18n/provider";
import { localizedCourse, localizedExperiment } from "@/lib/i18n/select";

export function LabClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { locale, t } = useLocale();
  const expId = searchParams.get("exp");
  const rawActive = EXPERIMENTS.find((e) => e.id === expId) ?? EXPERIMENTS[0];
  const active = localizedExperiment(rawActive, locale);
  const course = rawActive?.courseSlug ? getCourse(rawActive.courseSlug) : undefined;
  const courseLoc = course ? localizedCourse(course, locale) : undefined;

  const selectExp = (id: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("exp", id);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      document.getElementById("lab-stage")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-7">
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          {t.lab.title}
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-foreground-muted">
          {t.lab.lead}
        </p>
      </div>

      {/* Mobile experiment strip — keeps the stage above the fold */}
      <div className="lg:hidden">
        <div className="vml-chip-strip -mx-4 mb-4 px-4" role="tablist" aria-label={t.lab.listAria}>
          {EXPERIMENTS.map((e) => {
            const isActive = e.id === active.id;
            const loc = localizedExperiment(e, locale);
            return (
              <button
                key={e.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => selectExp(e.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors ${
                  isActive
                    ? "border-accent bg-accent-soft font-medium text-accent"
                    : "border-border bg-surface text-foreground-muted"
                }`}
              >
                <FlaskConical size={12} className={isActive ? "text-accent" : "text-foreground-faint"} />
                {loc.name}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[270px_minmax(0,1fr)]">
        {/* Experiment list (desktop) */}
        <aside className="hidden lg:block">
          <nav aria-label={t.lab.listAria} className="space-y-1.5 lg:sticky lg:top-[84px]">
            {EXPERIMENTS.map((e) => {
              const isActive = e.id === active.id;
              const loc = localizedExperiment(e, locale);
              return (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => selectExp(e.id)}
                  className={`w-full rounded-2xl border px-3.5 py-2.5 text-left transition-all duration-200 ${
                    isActive
                      ? "border-accent/40 bg-accent-soft shadow-[var(--shadow-sm)]"
                      : "border-border bg-surface hover:-translate-y-px hover:border-border-strong hover:shadow-[var(--shadow-sm)]"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <FlaskConical
                      size={13}
                      className={isActive ? "text-accent" : "text-foreground-faint"}
                    />
                    <span
                      className={`text-xs font-medium ${
                        isActive ? "text-accent" : "text-foreground"
                      }`}
                    >
                      {loc.name}
                    </span>
                  </div>
                  {locale === "zh" && (
                    <div className="mt-0.5 pl-5 text-[10px] text-foreground-faint">
                      {e.title}
                    </div>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active experiment */}
        <div id="lab-stage" className="min-w-0 scroll-mt-[72px]">
          <div key={`${active.id}-${locale}`} className="vml-fade-in">
            <div className="mb-4">
              <h2 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
                {active.name}
                {locale === "zh" && (
                  <span className="ml-2 text-sm font-normal text-foreground-faint">
                    {active.title}
                  </span>
                )}
              </h2>
              <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-foreground-muted">
                {active.desc}
              </p>
            </div>

            <MobileLabNotice />
            <Widget id={active.id} />

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className="vml-card p-4">
                <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-soft text-accent">
                    <HelpCircle size={13} />
                  </span>
                  {t.lab.questionsTitle}
                </div>
                <ul className="space-y-2 text-xs leading-relaxed text-foreground-muted">
                  {active.questionList.map((q, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="font-mono text-accent">{i + 1}.</span>
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="vml-card p-4">
                <div className="mb-2.5 text-xs font-semibold">{t.lab.relatedTitle}</div>
                <p className="text-xs leading-relaxed text-foreground-muted">
                  {courseLoc
                    ? t.lab.relatedCourse(courseLoc.name)
                    : t.lab.noCourse}
                </p>
                {course && courseLoc && (
                  <Link
                    href={`/courses/${course.slug}`}
                    className="vml-pill vml-pill-primary mt-3 px-3.5 py-1.5 text-xs"
                  >
                    {t.common.enterCourse} · {courseLoc.name} <ArrowRight size={12} />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
