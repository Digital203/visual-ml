import type { Metadata } from "next";
import { LegalContent } from "@/components/pages/LegalContent";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "隐私政策",
  description:
    "图解ML · Visual ML 隐私政策：不设账号、不收集身份信息；学习进度与对话仅保存在浏览器本地；AI 提问经服务端转发给模型服务商，请勿输入涉密或隐私信息。",
  path: "/privacy",
});

export default function PrivacyPage() {
  return <LegalContent kind="privacy" />;
}
