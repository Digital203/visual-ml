import type { Metadata } from "next";
import { TutorPageContent } from "@/components/pages/TutorPageContent";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "AI Tutor",
  description:
    "向理解你学习上下文的 AI 导师提问：直觉解释、数学推导、图解说明、代码实现、举例说明与理解测试六种模式。",
  path: "/tutor",
});

export default function TutorPage() {
  return <TutorPageContent />;
}
