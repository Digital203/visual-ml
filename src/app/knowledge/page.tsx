import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, CheckCircle2, Lock } from "lucide-react";
import { MODULES, KNOWLEDGE_NODES, getNodesByModule } from "@/lib/knowledge";
import { getCourse } from "@/content";

export const metadata: Metadata = {
  title: "知识体系",
  description: "机器学习系统化知识树：数学基础、经典机器学习、深度学习、现代 AI 与前沿研究。",
};

export default function KnowledgePage() {
  const nodeById = new Map(KNOWLEDGE_NODES.map((n) => [n.id, n]));
  const covered = KNOWLEDGE_NODES.filter((n) => n.courseSlug).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 max-w-3xl">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">知识体系</h1>
        <p className="mt-2 text-sm leading-relaxed text-foreground-muted">
          图解ML 的知识树覆盖六大模块：从数学基础到前沿研究。节点之间的连接表示先修关系；
          已上线课程的节点可以直接跳转学习（共 {covered} / {KNOWLEDGE_NODES.length} 个知识点已有对应课程）。
        </p>
        <div className="mt-3 flex flex-wrap gap-4 text-xs text-foreground-muted">
          <span className="inline-flex items-center gap-1.5">
            <BookOpen size={13} className="text-accent" /> 已有完整课程
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 size={13} className="text-foreground-faint" /> 规划中 · 稳定知识
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lock size={13} className="text-warning" /> 前沿知识（持续更新）
          </span>
        </div>
      </div>

      <div className="space-y-10">
        {MODULES.map((mod) => {
          const nodes = getNodesByModule(mod.id);
          const withCourse = nodes.filter((n) => n.courseSlug).length;
          return (
            <section key={mod.id} id={mod.id} className="scroll-mt-20">
              <div className="mb-4 flex items-start gap-3">
                <div
                  className="mt-1 h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: mod.color }}
                />
                <div>
                  <div className="text-[11px] font-medium text-foreground-faint">
                    Module {String(mod.order).padStart(2, "0")} · {withCourse}/{nodes.length} 已有课程
                  </div>
                  <h2 className="text-lg font-semibold tracking-tight">
                    {mod.titleZh}{" "}
                    <span className="text-sm font-normal text-foreground-faint">
                      {mod.title}
                    </span>
                  </h2>
                  <p className="mt-0.5 text-xs text-foreground-muted">{mod.description}</p>
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {nodes.map((n) => {
                  const course = n.courseSlug ? getCourse(n.courseSlug) : undefined;
                  const prereqs = (n.prerequisites ?? [])
                    .map((id) => nodeById.get(id))
                    .filter(Boolean);
                  const inner = (
                    <div
                      className={`flex h-full flex-col rounded-lg border p-3 transition-all ${
                        course
                          ? "border-accent/30 bg-surface hover:border-accent hover:shadow-sm"
                          : "border-border bg-surface/70"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-medium leading-tight">
                            {n.titleZh}
                          </div>
                          <div className="text-[11px] text-foreground-faint">
                            {n.title}
                          </div>
                        </div>
                        {course ? (
                          <span className="shrink-0 rounded-full bg-accent-soft px-1.5 py-0.5 text-[9px] font-medium text-accent">
                            课程
                          </span>
                        ) : n.layer === "frontier" ? (
                          <span className="shrink-0 rounded-full bg-warning-soft px-1.5 py-0.5 text-[9px] font-medium text-warning">
                            前沿
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1.5 flex-1 text-[11px] leading-relaxed text-foreground-muted">
                        {n.summary}
                      </p>
                      {prereqs.length > 0 && (
                        <div className="mt-2 flex flex-wrap items-center gap-1 text-[10px] text-foreground-faint">
                          <span>先修:</span>
                          {prereqs.map((p) => (
                            <span
                              key={p!.id}
                              className="rounded border border-border px-1.5 py-0.5"
                            >
                              {p!.titleZh}
                            </span>
                          ))}
                        </div>
                      )}
                      {course && (
                        <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-accent">
                          进入课程 <ArrowRight size={11} />
                        </span>
                      )}
                    </div>
                  );
                  return course ? (
                    <Link key={n.id} href={`/courses/${course.slug}`} className="block">
                      {inner}
                    </Link>
                  ) : (
                    <div key={n.id}>{inner}</div>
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
