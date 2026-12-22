"use client";

import dynamic from "next/dynamic";
import { useLocale } from "@/lib/i18n/provider";

const GradientDescentSimulator = dynamic(
  () => import("@/components/widgets/GradientDescentSimulator").then((m) => m.GradientDescentSimulator),
  { ssr: false, loading: () => <WidgetLoading /> }
);
const NeuralNetworkPlayground = dynamic(
  () => import("@/components/widgets/NeuralNetworkPlayground").then((m) => m.NeuralNetworkPlayground),
  { ssr: false, loading: () => <WidgetLoading /> }
);
const AttentionVisualizer = dynamic(
  () => import("@/components/widgets/AttentionVisualizer").then((m) => m.AttentionVisualizer),
  { ssr: false, loading: () => <WidgetLoading /> }
);
const LinearRegressionFitter = dynamic(
  () => import("@/components/widgets/LinearRegressionFitter").then((m) => m.LinearRegressionFitter),
  { ssr: false, loading: () => <WidgetLoading /> }
);
const KMeansSimulator = dynamic(
  () => import("@/components/widgets/KMeansSimulator").then((m) => m.KMeansSimulator),
  { ssr: false, loading: () => <WidgetLoading /> }
);
const CNNExplorer = dynamic(
  () => import("@/components/widgets/CNNExplorer").then((m) => m.CNNExplorer),
  { ssr: false, loading: () => <WidgetLoading /> }
);
const SigmoidLab = dynamic(
  () => import("@/components/widgets/SigmoidLab").then((m) => m.SigmoidLab),
  { ssr: false, loading: () => <WidgetLoading /> }
);
const DecisionTreeSplitter = dynamic(
  () => import("@/components/widgets/DecisionTreeSplitter").then((m) => m.DecisionTreeSplitter),
  { ssr: false, loading: () => <WidgetLoading /> }
);
const BackpropStepper = dynamic(
  () => import("@/components/widgets/BackpropStepper").then((m) => m.BackpropStepper),
  { ssr: false, loading: () => <WidgetLoading /> }
);
const KnnExplorer = dynamic(
  () => import("@/components/widgets/KnnExplorer").then((m) => m.KnnExplorer),
  { ssr: false, loading: () => <WidgetLoading /> }
);
const PCAProjector = dynamic(
  () => import("@/components/widgets/PCAProjector").then((m) => m.PCAProjector),
  { ssr: false, loading: () => <WidgetLoading /> }
);
const OverfitPlayground = dynamic(
  () => import("@/components/widgets/OverfitPlayground").then((m) => m.OverfitPlayground),
  { ssr: false, loading: () => <WidgetLoading /> }
);

function WidgetLoading() {
  const { locale } = useLocale();
  return (
    <div className="flex h-72 items-center justify-center rounded-2xl border border-border bg-surface text-sm text-foreground-faint">
      <span className="inline-flex items-center gap-2">
        <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
        {locale === "en" ? "Loading experiment…" : "正在加载交互实验…"}
      </span>
    </div>
  );
}

const WIDGETS: Record<string, React.ComponentType> = {
  "gradient-descent": GradientDescentSimulator,
  "nn-playground": NeuralNetworkPlayground,
  "attention": AttentionVisualizer,
  "linear-regression": LinearRegressionFitter,
  "kmeans": KMeansSimulator,
  "cnn-explorer": CNNExplorer,
  "sigmoid-lab": SigmoidLab,
  "tree-splitter": DecisionTreeSplitter,
  "backprop-stepper": BackpropStepper,
  "knn-explorer": KnnExplorer,
  "pca-projector": PCAProjector,
  "overfit-playground": OverfitPlayground,
};

export function Widget({ id }: { id: string }) {
  const Comp = WIDGETS[id];
  if (!Comp) {
    return (
      <div className="rounded-xl border border-dashed border-border p-6 text-sm text-foreground-faint">
        未知的实验组件：{id}
      </div>
    );
  }
  return <Comp />;
}
