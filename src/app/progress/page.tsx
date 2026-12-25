import { Suspense } from "react";
import type { Metadata } from "next";
import { ProgressContent } from "@/components/pages/ProgressContent";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "学习进度",
  description:
    "个人学习进度与数据统计：完成小节、测试正确率、连续天数与最近学习活动，全部保存在浏览器本地，支持导出与导入备份。",
  path: "/progress",
});

export default function ProgressPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="h-9 w-52 animate-pulse rounded-xl bg-surface-subtle" />
          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            <div className="h-56 animate-pulse rounded-[20px] bg-surface-subtle" />
            <div className="h-56 animate-pulse rounded-[20px] bg-surface-subtle" />
          </div>
        </div>
      }
    >
      <ProgressContent />
    </Suspense>
  );
}
