import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Clock, FlaskConical } from "lucide-react";
import { COURSES } from "@/content";
import { MODULES } from "@/lib/knowledge";

export const metadata: Metadata = {
  title: "课程",
  description: "图解ML 首批八门机器学习核心课程，从线性回归到 Transformer。",
};

const DIFFICULTY_LABEL: Record<string, string> = {
  beginner: "入门",
  intermediate: "进阶",
  advanced: "高级",
};

export default function CoursesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          课程
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-foreground-muted">
          每门课程都采用统一的教学结构：学习目标 → 动机 → 直觉 → 核心概念 → 数学推导 → 图解 → 交互实验 → 代码实现 → 应用 → 理解测试 → 总结。
          建议从 <Link href="/courses/linear-regression" className="text-accent hover:underline">Linear Regression</Link> 开始，按先修顺序递进。
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {COURSES.map((course) => {
          const mod = MODULES.find((m) => m.id === course.moduleId);
          return (
            <Link
              key={course.slug}
              href={`/courses/${course.slug}`}
              className="group flex flex-col rounded-xl border border-border bg-surface p-5 transition-all hover:border-accent/40 hover:shadow-sm"
            >
              <div className="mb-3 flex items-center justify-between">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-base font-semibold text-white"
                  style={{ backgroundColor: course.accent }}
                >
                  {course.glyph}
                </span>
                <span className="rounded-full border border-border px-2 py-0.5 text-[10px] text-foreground-muted">
                  {DIFFICULTY_LABEL[course.difficulty]}
                </span>
              </div>
              <div className="text-[11px] font-medium text-foreground-faint">
                {mod?.titleZh}
              </div>
              <h2 className="mt-0.5 text-[15px] font-semibold group-hover:text-accent">
                {course.title}
              </h2>
              <div className="text-xs text-foreground-faint">{course.titleZh}</div>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-foreground-muted">
                {course.tagline}
              </p>
              <div className="mt-4 flex items-center gap-4 text-[11px] text-foreground-faint">
                <span className="inline-flex items-center gap-1">
                  <Clock size={12} /> {course.estimatedMinutes} 分钟
                </span>
                {course.widgets.length > 0 && (
                  <span className="inline-flex items-center gap-1">
                    <FlaskConical size={12} /> {course.widgets.length} 个实验
                  </span>
                )}
                <span className="ml-auto inline-flex items-center gap-1 text-accent opacity-0 transition-opacity group-hover:opacity-100">
                  进入 <ArrowRight size={12} />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
