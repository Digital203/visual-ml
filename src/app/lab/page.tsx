import { Suspense } from "react";
import type { Metadata } from "next";
import { LabClient } from "@/components/lab/LabClient";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "交互实验室",
  description:
    "梯度下降、神经网络与反向传播、注意力机制、CNN、K-means、PCA、KNN、过拟合等交互式机器学习实验，全部在浏览器中真实计算。",
  path: "/lab",
});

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
