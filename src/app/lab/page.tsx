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
          加载交互实验室…
        </div>
      }
    >
      <LabClient />
    </Suspense>
  );
}
