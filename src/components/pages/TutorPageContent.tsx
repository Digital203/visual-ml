"use client";

import { TutorPanel } from "@/components/tutor/TutorPanel";
import { useLocale } from "@/lib/i18n/provider";
import { Reveal } from "@/components/ui/Reveal";

const SUGGESTIONS = {
  zh: [
    "为什么 Transformer 中 Q 和 K 要做点积？",
    "用直觉解释什么是梯度下降？",
    "交叉熵损失和均方误差有什么区别？",
    "反向传播中的链式法则具体是怎么用的？",
    "Batch Normalization 为什么能加速训练？",
  ],
  en: [
    "Why do Q and K take a dot product in a Transformer?",
    "Explain gradient descent intuitively.",
    "What is the difference between cross-entropy and MSE?",
    "How exactly is the chain rule used in backpropagation?",
    "Why does Batch Normalization speed up training?",
  ],
};

export function TutorPageContent() {
  const { locale, t } = useLocale();

  return (
    <div className="vml-grid-bg mx-auto max-w-5xl px-4 py-9 sm:px-6">
      <Reveal>
        <div className="mb-6">
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {t.tutor.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-foreground-muted">
            {t.tutor.lead}
          </p>
        </div>
      </Reveal>

      <div className="h-[calc(100vh-280px)] min-h-[480px] overflow-hidden rounded-2xl border border-border bg-surface shadow-[var(--shadow-md)]">
        <TutorPanel key={locale} suggestions={SUGGESTIONS[locale]} />
      </div>

      <div className="mt-4 rounded-2xl border border-border bg-surface/70 px-4 py-3 text-xs leading-relaxed text-foreground-muted backdrop-blur">
        {t.tutor.footerHint}
      </div>
    </div>
  );
}
