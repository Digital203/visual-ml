import type { Metadata } from "next";
import { SetupContent } from "@/components/pages/SetupContent";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "接入你的模型",
  description:
    "用你自己的 OpenAI 兼容模型驱动 AI Tutor：填写 Base URL、模型名与 API Key，一键测试连接。支持 DeepSeek、OpenRouter、OpenAI 与本地 Ollama / vLLM。",
  path: "/setup",
});

export default function SetupPage() {
  return <SetupContent />;
}
