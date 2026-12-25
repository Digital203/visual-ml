import type { Metadata } from "next";
import { HomeContent } from "@/components/pages/HomeContent";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "图解ML · Visual ML — 拖一下参数，看懂机器学习",
  description:
    "44 门系统课程、72 个知识点、12 个真实计算驱动的交互实验与 AI Tutor 伴学。Learn Machine Learning by Seeing, Exploring and Asking.",
  path: "/",
});

export default function HomePage() {
  return <HomeContent />;
}
