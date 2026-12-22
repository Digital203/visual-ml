"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { ArrowRight, FlaskConical, HelpCircle } from "lucide-react";
import { EXPERIMENTS, getCourse } from "@/content";
import { Widget } from "@/components/widgets/WidgetRegistry";

export function LabClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const expId = searchParams.get("exp");
  const active = EXPERIMENTS.find((e) => e.id === expId) ?? EXPERIMENTS[0];
  const course = active?.courseSlug ? getCourse(active.courseSlug) : undefined;

  const selectExp = (id: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("exp", id);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          交互实验室
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-foreground-muted">
          每个实验都基于真实的数学计算：改变参数，图形与数值实时同步更新。
          所有实验都可以脱离课程独立使用。
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* Experiment list */}
        <aside>
          <nav aria-label="实验列表" className="space-y-1.5 lg:sticky lg:top-[72px]">
            {EXPERIMENTS.map((e) => {
              const isActive = e.id === active?.id;
              return (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => selectExp(e.id)}
                  className={`w-full rounded-lg border px-3 py-2.5 text-left transition-colors ${
                    isActive
                      ? "border-accent/50 bg-accent-soft"
                      : "border-border bg-surface hover:border-border-strong"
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
                      {e.titleZh}
                    </span>
                  </div>
                  <div className="mt-0.5 pl-5 text-[10px] text-foreground-faint">
                    {e.title}
                  </div>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active experiment */}
        <div className="min-w-0">
          {active && (
            <>
              <div className="mb-4">
                <h2 className="text-lg font-semibold tracking-tight">
                  {active.titleZh}{" "}
                  <span className="text-sm font-normal text-foreground-faint">
                    {active.title}
                  </span>
                </h2>
                <p className="mt-1 text-sm text-foreground-muted">{active.description}</p>
              </div>

              <Widget id={active.id} />

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-border bg-surface p-4">
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold">
                    <HelpCircle size={14} className="text-accent" />
                    关键问题（思考与探索）
                  </div>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-foreground-muted">
                    {active.questions.map((q, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-foreground-faint">{i + 1}.</span>
                        <span>{q}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-border bg-surface p-4">
                  <div className="mb-2 text-xs font-semibold">原理说明与相关课程</div>
                  <p className="text-xs leading-relaxed text-foreground-muted">
                    {course
                      ? `该实验对应课程《${course.titleZh} · ${course.title}》：先读课程可系统理解背后的数学推导，再回到实验验证直觉。`
                      : "该实验暂无关联课程。"}
                  </p>
                  {course && (
                    <Link
                      href={`/courses/${course.slug}`}
                      className="mt-3 inline-flex items-center gap-1 rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent-hover"
                    >
                      进入课程《{course.titleZh}》 <ArrowRight size={12} />
                    </Link>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
