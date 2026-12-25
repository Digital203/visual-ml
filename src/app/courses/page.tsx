import type { Metadata } from "next";
import { CoursesContent } from "@/components/pages/CoursesContent";
import { COURSES } from "@/content";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "课程",
  description: `图解ML 机器学习课程体系：${COURSES.length} 门课程覆盖数学基础、经典机器学习、深度学习、现代 AI 与前沿研究方向，每门都配有真实计算驱动的交互实验。`,
  path: "/courses",
});

export default function CoursesPage() {
  return <CoursesContent />;
}
