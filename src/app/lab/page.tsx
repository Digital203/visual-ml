import { Suspense } from "react";
import type { Metadata } from "next";
import { LabClient } from "@/components/lab/LabClient";

export const metadata: Metadata = {
  title: "交互实验室",
  description: "梯度下降、神经网络、注意力机制等交互式机器学习实验。",
};

export default function LabPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 text-sm text-foreground-faint sm:px-6">
          <span className="inline-flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
            Lab · 交互实验室
          </span>
        </div>
      }
    >
      <LabClient />
    </Suspense>
  );
}
