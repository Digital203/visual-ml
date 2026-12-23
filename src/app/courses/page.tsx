import type { Metadata } from "next";
import { CoursesContent } from "@/components/pages/CoursesContent";
import { COURSES } from "@/content";

export const metadata: Metadata = {
  title: "课程",
  description: `图解ML 机器学习课程体系：${COURSES.length} 门课程覆盖数学基础、经典机器学习、深度学习与前沿方向。`,
};

export default function CoursesPage() {
  return <CoursesContent />;
}
