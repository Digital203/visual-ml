import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="text-sm font-semibold">图解ML · Visual ML</p>
          <p className="mt-1 text-sm text-foreground-muted">
            Learn Machine Learning by Seeing, Exploring and Asking.
          </p>
        </div>
        <div className="flex gap-5 text-sm text-foreground-muted">
          <Link href="/knowledge" className="hover:text-foreground">
            知识体系
          </Link>
          <Link href="/courses" className="hover:text-foreground">
            课程
          </Link>
          <Link href="/lab" className="hover:text-foreground">
            交互实验室
          </Link>
          <Link href="/tutor" className="hover:text-foreground">
            AI Tutor
          </Link>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-foreground-faint">
        以交互式可视化为核心 · 用真实计算驱动每一张图
      </div>
    </footer>
  );
}
