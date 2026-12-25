import type { Metadata } from "next";
import { KnowledgeContent } from "@/components/pages/KnowledgeContent";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "知识体系",
  description:
    "机器学习系统化知识树：六大模块、72 个知识点，覆盖数学基础、经典机器学习、深度学习、现代 AI 与前沿研究，并标出先修关系。",
  path: "/knowledge",
});

export default function KnowledgePage() {
  return <KnowledgeContent />;
}
