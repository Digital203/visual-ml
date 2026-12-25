import type { Metadata } from "next";
import { LegalContent } from "@/components/pages/LegalContent";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "用户协议",
  description:
    "图解ML · Visual ML 用户协议：服务内容、AI 生成内容与学术诚信提示、使用规范、知识产权、定制服务与免责说明。",
  path: "/terms",
});

export default function TermsPage() {
  return <LegalContent kind="terms" />;
}
