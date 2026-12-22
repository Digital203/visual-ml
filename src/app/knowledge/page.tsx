import type { Metadata } from "next";
import { KnowledgeContent } from "@/components/pages/KnowledgeContent";

export const metadata: Metadata = {
  title: "知识体系",
  description:
    "机器学习系统化知识树：数学基础、经典机器学习、深度学习、现代 AI 与前沿研究。",
};

export default function KnowledgePage() {
  return <KnowledgeContent />;
}
