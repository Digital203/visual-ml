"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Lock } from "lucide-react";
import { MODULES, KNOWLEDGE_NODES, getNodesByModule } from "@/lib/knowledge";
import { getCourse } from "@/content";
import { useLocale } from "@/lib/i18n/provider";
import {
  localizedCourse,
  localizedModule,
  localizedNode,
} from "@/lib/i18n/select";
import { Reveal } from "@/components/ui/Reveal";

export function KnowledgeContent() {
  const { locale, t } = useLocale();
  const nodeById = new Map(KNOWLEDGE_NODES.map((n) => [n.id, n]));
  const covered = KNOWLEDGE_NODES.filter((n) => n.courseSlug).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <Reveal>
        <div className="mb-9 max-w-3xl">
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {t.knowledge.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-foreground-muted">
            {t.knowledge.lead}
          </p>
          <p className="mt-2 text-sm font-medium text-accent">
            {t.home.nodesCovered(covered, KNOWLEDGE_NODES.length)}
          </p>
          <div className="mt-4 flex flex-wrap gap-4 text-xs text-foreground-muted">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen size={13} className="text-accent" /> {t.knowledge.legendCovered}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={13} className="text-foreground-faint" />{" "}
              {t.knowledge.legendPlanned}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock size={13} className="text-warning" /> {t.knowledge.legendFrontier}
            </span>
          </div>
        </div>
      </Reveal>

      <div className="space-y-11">
        {MODULES.map((mod) => {
          const nodes = getNodesByModule(mod.id);
          const withCourse = nodes.filter((n) => n.courseSlug).length;
          const modLoc = localizedModule(mod, locale);
          return (
            <section key={mod.id} id={mod.id} className="scroll-mt-20">
              <Reveal>
                <div className="mb-4 flex items-start gap-3">
                  <div
                    className="mt-1 h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: mod.color }}
                  />
                  <div>
                    <div className="text-[11px] font-medium text-foreground-faint">
                      {t.knowledge.moduleLabel} {String(mod.order).padStart(2, "0")} ·{" "}
                      {t.common.moduleProgress(withCourse, nodes.length)}
                    </div>
                    <h2 className="font-display text-lg font-semibold tracking-tight">
                      {modLoc.name}{" "}
                      {locale === "zh" && (
                        <span className="text-sm font-normal text-foreground-faint">
                          {mod.title}
                        </span>
                      )}
                    </h2>
                    <p className="mt-0.5 text-xs text-foreground-muted">{modLoc.desc}</p>
                  </div>
                </div>
              </Reveal>

              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {nodes.map((n, i) => {
                  const course = n.courseSlug ? getCourse(n.courseSlug) : undefined;
                  const courseLoc = course ? localizedCourse(course, locale) : undefined;
                  const nLoc = localizedNode(n, locale);
                  const prereqs = (n.prerequisites ?? [])
                    .map((id) => nodeById.get(id))
                    .filter(Boolean);
                  const inner = (
                    <div
                      className={`flex h-full flex-col rounded-2xl border p-3.5 transition-all ${
                        course
                          ? "vml-card-hover border-accent/35 bg-surface hover:border-accent"
                          : "border-border bg-surface/70"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-medium leading-tight">
                            {nLoc.name}
                          </div>
                          {locale === "zh" && (
                            <div className="text-[11px] text-foreground-faint">{n.title}</div>
                          )}
                        </div>
                        {course ? (
                          <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-[9px] font-medium text-accent">
                            {t.common.covered}
                          </span>
                        ) : n.layer === "frontier" ? (
                          <span className="shrink-0 rounded-full bg-warning-soft px-2 py-0.5 text-[9px] font-medium text-warning">
                            {t.common.frontier}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1.5 flex-1 text-[11px] leading-relaxed text-foreground-muted">
                        {nLoc.desc}
                      </p>
                      {prereqs.length > 0 && (
                        <div className="mt-2 flex flex-wrap items-center gap-1 text-[10px] text-foreground-faint">
                          <span>{t.common.prerequisites}:</span>
                          {prereqs.map((p) => (
                            <span
                              key={p!.id}
                              className="rounded-full border border-border px-1.5 py-0.5"
                            >
                              {localizedNode(p!, locale).name}
                            </span>
                          ))}
                        </div>
                      )}
                      {course && courseLoc && (
                        <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-accent">
                          {t.knowledge.coveredIn}: {courseLoc.name}
                          <ArrowRight size={11} />
                        </span>
                      )}
                    </div>
                  );
                  return course ? (
                    <Reveal key={n.id} delay={(i % 3) * 45} className="h-full">
                      <Link href={`/courses/${course.slug}`} className="block h-full">
                        {inner}
                      </Link>
                    </Reveal>
                  ) : (
                    <Reveal key={n.id} delay={(i % 3) * 45} className="h-full">
                      {inner}
                    </Reveal>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
