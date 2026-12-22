import type { Metadata } from "next";
import { TutorPanel } from "@/components/tutor/TutorPanel";

export const metadata: Metadata = {
  title: "AI Tutor",
  description: "向理解你学习上下文的 AI 导师提问：直觉解释、数学推导、图解说明、代码实现。",
};

const SUGGESTIONS = [
  "为什么 Transformer 中 Q 和 K 要做点积？",
  "用直觉解释什么是梯度下降？",
  "交叉熵损失和均方误差有什么区别？",
  "反向传播中的链式法则具体是怎么用的？",
  "Batch Normalization 为什么能加速训练？",
];

export default function TutorPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-5">
        <h1 className="text-2xl font-semibold tracking-tight">AI Tutor</h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-foreground-muted">
          独立问答入口：可自由提问任意机器学习问题，并选择讲解模式（直觉 / 数学 / 图解 / 代码 / 举例 / 测试理解）。
          在课程页面内的 Tutor 会自动获得当前课程与章节上下文。
        </p>
      </div>

      <div className="h-[calc(100vh-260px)] min-h-[480px] overflow-hidden rounded-xl border border-border bg-surface">
        <TutorPanel suggestions={SUGGESTIONS} />
      </div>

      <div className="mt-4 rounded-lg border border-border bg-surface-subtle/50 px-4 py-3 text-xs leading-relaxed text-foreground-muted">
        <strong className="text-foreground">提示：</strong>
        对话历史自动保存在浏览器中；进入任意课程页面，可点击右侧 AI Tutor 结合当前章节内容提问。
        要让 Tutor 理解具体课程，请在课程学习页中使用它。
      </div>
    </div>
  );
}
