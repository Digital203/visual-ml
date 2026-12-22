import type { Metadata } from "next";
import { CoursesContent } from "@/components/pages/CoursesContent";

export const metadata: Metadata = {
  title: "课程",
  description: "图解ML 首批八门机器学习核心课程，从线性回归到 Transformer。",
};

export default function CoursesPage() {
  return <CoursesContent />;
}
