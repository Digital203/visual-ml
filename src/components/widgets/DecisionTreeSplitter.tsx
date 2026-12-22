"use client";

import { useMemo, useState } from "react";
import { mulberry32, gaussian } from "@/lib/ml/linalg";
import { splitAt, sweepSplits, type SplitSample } from "@/lib/ml/tree";
import { useLocale } from "@/lib/i18n/provider";

const W = 640;
const H = 300;
const X_MIN = 0;
const X_MAX = 10;
const AXIS_Y = 150;

const T = {
  zh: {
    criterionLabel: "不纯度准则",
    giniBtn: "基尼不纯度 Gini",
    entropyBtn: "信息熵 Entropy",
    newData: "换一批数据",
    jumpBest: (t: string) => `跳到最优分裂 t = ${t}`,
    clickHint: "点击散点图任意位置移动分裂阈值",
    svgAria: "一维特征上的分裂阈值",
    leftChildSvg: "左子节点：x ≤ t",
    rightChildSvg: "右子节点：x > t",
    gainCurveCaption: "信息增益曲线（随阈值变化）",
    leftChild: "左子节点",
    rightChild: "右子节点",
    nodeCount: (n: number, pct: number) => `n=${n}（${pct}%）`,
    emptyNode: "空节点",
    giniMetric: "基尼不纯度",
    entropyMetric: "熵",
    parentGini: "父节点 基尼",
    parentEntropy: "父节点 熵",
    subtractChildren: "↓ 减去加权子节点不纯度",
    infoGain: (v: string) => `信息增益 = ${v}`,
    observeLabel: "观察什么：",
    observeBody:
      "把阈值拖到两个类别混杂最少的间隙处（紫色增益曲线的峰顶）， 信息增益达到最大——这就是 CART 在每个节点做的穷举搜索。把阈值混进类别中间时，两个子节点都不纯，增益塌陷。 蓝/橙小条显示每个子节点内两类样本的占比：越单色越「纯」。",
  },
  en: {
    criterionLabel: "Impurity criterion",
    giniBtn: "Gini impurity",
    entropyBtn: "Entropy",
    newData: "New sample",
    jumpBest: (t: string) => `Jump to best split t = ${t}`,
    clickHint: "Click anywhere on the scatter to move the split threshold",
    svgAria: "Split threshold on a one-dimensional feature",
    leftChildSvg: "Left child: x ≤ t",
    rightChildSvg: "Right child: x > t",
    gainCurveCaption: "Information gain curve (vs threshold)",
    leftChild: "Left child",
    rightChild: "Right child",
    nodeCount: (n: number, pct: number) => `n=${n} (${pct}%)`,
    emptyNode: "Empty node",
    giniMetric: "Gini impurity",
    entropyMetric: "Entropy",
    parentGini: "Parent Gini",
    parentEntropy: "Parent entropy",
    subtractChildren: "↓ minus weighted child impurity",
    infoGain: (v: string) => `Information gain = ${v}`,
    observeLabel: "What to look for: ",
    observeBody:
      "Drag the threshold into the gap where the two classes mix the least (the peak of the purple gain curve) and the information gain reaches its maximum — that is exactly the exhaustive search CART runs at every node. Drop the threshold in the middle of a class and both children stay impure, so the gain collapses. The blue/orange bars show the class mix inside each child: the more monochrome, the purer.",
  },
} as const;

const toPx = (x: number): number => ((x - X_MIN) / (X_MAX - X_MIN)) * (W - 60) + 30;

function genData(seed: number): SplitSample[] {
  const rand = mulberry32(seed);
  const out: SplitSample[] = [];
  const groups: { c: number; sd: number; label: 0 | 1; n: number }[] = [
    { c: 2.0, sd: 0.8, label: 0, n: 9 },
    { c: 4.6, sd: 0.7, label: 1, n: 7 },
    { c: 5.6, sd: 0.7, label: 0, n: 6 },
    { c: 8.2, sd: 0.8, label: 1, n: 8 },
  ];
  for (const g of groups) {
    for (let i = 0; i < g.n; i++) {
      out.push({ x: Math.max(0.2, Math.min(9.8, gaussian(rand, g.c, g.sd))), label: g.label });
    }
  }
  return out;
}

const LABEL_COLOR = ["#2563eb", "#e0662a"];

export function DecisionTreeSplitter() {
  const { locale } = useLocale();
  const t = T[locale];
  const [seed, setSeed] = useState(3);
  const [criterion, setCriterion] = useState<"gini" | "entropy">("gini");
  const [threshold, setThreshold] = useState(5.1);
  const samples = useMemo(() => genData(seed), [seed]);
  const { curve, best } = useMemo(() => sweepSplits(samples, criterion), [samples, criterion]);
  const split = useMemo(() => splitAt(samples, threshold, criterion), [samples, threshold, criterion]);

  const parentLabels = samples.map((s) => s.label);
  const parentImpure = criterion === "gini" ? splitAt(samples, threshold, "gini") : null;
  const parent =
    criterion === "gini"
      ? (() => {
          const n = parentLabels.length;
          const p1 = parentLabels.filter((l) => l === 1).length / n;
          return 1 - p1 * p1 - (1 - p1) * (1 - p1);
        })()
      : (() => {
          const n = parentLabels.length;
          const p1 = parentLabels.filter((l) => l === 1).length / n;
          const h = (p: number) => (p > 0 ? -p * Math.log2(p) : 0);
          return h(p1) + h(1 - p1);
        })();
  void parentImpure;

  const metric = criterion === "gini" ? split.weightedGini : split.weightedEntropy;
  const gain = criterion === "gini" ? split.gain : split.entropyGain;
  const maxGain = Math.max(parent, 1e-6);

  // gain curve mapping
  const maxCurveGain = Math.max(0.05, ...curve.map((c) => c.gain));
  const curvePts = curve
    .map((c) => `${toPx(c.t).toFixed(1)},${(250 - (c.gain / maxCurveGain) * 60).toFixed(1)}`)
    .join(" ");

  const purityBar = (
    name: string,
    left: SplitSample[],
    impurity: number,
    share: number
  ) => {
    const n = left.length;
    const ones = left.filter((s) => s.label === 1).length;
    const zeros = n - ones;
    return (
      <div className="rounded-lg border border-border bg-surface p-3">
        <div className="mb-1 flex items-center justify-between text-xs">
          <span className="font-semibold">{name}</span>
          <span className="font-mono text-[10px] text-foreground-faint">
            {t.nodeCount(n, Math.round(share * 100))}
          </span>
        </div>
        {n === 0 ? (
          <div className="py-3 text-center text-[11px] text-foreground-faint">{t.emptyNode}</div>
        ) : (
          <>
            <div className="flex h-5 w-full overflow-hidden rounded">
              <div
                className="flex items-center justify-center text-[10px] font-semibold text-white"
                style={{ width: `${(zeros / n) * 100}%`, background: LABEL_COLOR[0] }}
              >
                {zeros > 0 && zeros}
              </div>
              <div
                className="flex items-center justify-center text-[10px] font-semibold text-white"
                style={{ width: `${(ones / n) * 100}%`, background: LABEL_COLOR[1] }}
              >
                {ones > 0 && ones}
              </div>
            </div>
            <div className="mt-1.5 flex justify-between text-[11px]">
              <span className="text-foreground-muted">
                {criterion === "gini" ? t.giniMetric : t.entropyMetric}
              </span>
              <span className="font-mono">{impurity.toFixed(3)}</span>
            </div>
          </>
        )}
      </div>
    );
  };

  const onScatterClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const x = X_MIN + ((px - 30) / (W - 60)) * (X_MAX - X_MIN);
    setThreshold(Math.max(0.2, Math.min(9.8, x)));
  };

  return (
    <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center gap-3 text-xs">
        <span className="font-medium text-foreground-muted">{t.criterionLabel}</span>
        {(["gini", "entropy"] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCriterion(c)}
            className={`rounded-md border px-2.5 py-1 ${
              criterion === c
                ? "border-accent bg-accent-soft font-medium text-accent"
                : "border-border text-foreground-muted hover:border-border-strong"
            }`}
          >
            {c === "gini" ? t.giniBtn : t.entropyBtn}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setSeed((s) => s + 1)}
          className="rounded-md border border-border px-2.5 py-1 text-foreground-muted hover:border-border-strong"
        >
          {t.newData}
        </button>
        {best && (
          <button
            type="button"
            onClick={() => setThreshold(Number(best.t.toFixed(2)))}
            className="rounded-md bg-accent px-2.5 py-1 font-medium text-white hover:bg-accent-hover"
          >
            {t.jumpBest(best.t.toFixed(2))}
          </button>
        )}
        <span className="ml-auto text-[11px] text-foreground-faint">{t.clickHint}</span>
      </div>

      {/* 1D scatter with draggable threshold */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full cursor-crosshair rounded-lg border border-border bg-surface-subtle/40 select-none"
        onClick={onScatterClick}
        role="img"
        aria-label={t.svgAria}
      >
        <line x1="20" y1={AXIS_Y} x2={W - 20} y2={AXIS_Y} stroke="#a1a1aa" strokeWidth="1" />
        {[0, 2, 4, 6, 8, 10].map((t) => (
          <g key={t}>
            <line x1={toPx(t)} y1={AXIS_Y - 4} x2={toPx(t)} y2={AXIS_Y + 4} stroke="#a1a1aa" />
            <text x={toPx(t)} y={AXIS_Y + 18} fontSize="10" textAnchor="middle" fill="#71717a">
              {t}
            </text>
          </g>
        ))}
        {/* side tints */}
        <rect x="0" y="0" width={toPx(threshold)} height={H - 60} fill="#2b46c8" opacity="0.045" />
        <rect x={toPx(threshold)} y="0" width={W - toPx(threshold)} height={H - 60} fill="#e0662a" opacity="0.045" />

        {/* threshold line */}
        <line x1={toPx(threshold)} y1="10" x2={toPx(threshold)} y2={H - 60} stroke="#0f172a" strokeWidth="2" strokeDasharray="6 4" />
        <text x={toPx(threshold)} y="8" fontSize="11" textAnchor="middle" fontWeight="700">
          t = {threshold.toFixed(2)}
        </text>

        {/* points jittered */}
        {samples.map((s, i) => {
          const jitter = ((i * 37) % 9) - 4;
          const above = s.x <= threshold;
          const y = above ? 60 + (jitter + 4) * 4 : AXIS_Y + 24 + (jitter + 4) * 4;
          return (
            <circle
              key={i}
              cx={toPx(s.x)}
              cy={Math.max(30, Math.min(H - 70, y))}
              r="6"
              fill={LABEL_COLOR[s.label]}
              stroke="#fff"
              strokeWidth="1.4"
            />
          );
        })}
        <text x="36" y="26" fontSize="10" fill="#2b46c8" fontWeight="600">{t.leftChildSvg}</text>
        <text x={W - 36} y={AXIS_Y + 44} fontSize="10" fill="#e0662a" fontWeight="600" textAnchor="end">{t.rightChildSvg}</text>

        {/* gain curve */}
        <text x="30" y={H - 40} fontSize="10" fill="#71717a">
          {t.gainCurveCaption}
        </text>
        <polyline points={curvePts} fill="none" stroke="#7a3fc4" strokeWidth="1.6" />
        <line x1={toPx(threshold)} y1={245} x2={toPx(threshold)} y2={H - 10} stroke="#0f172a" strokeWidth="1" strokeDasharray="3 3" />
        <circle
          cx={toPx(threshold)}
          cy={250 - (gain / maxCurveGain) * 60}
          r="4"
          fill="#7a3fc4"
          stroke="#fff"
          strokeWidth="1.4"
        />
      </svg>

      {/* decomposition */}
      <div className="mt-4 grid gap-3 md:grid-cols-[1fr_1.2fr_1fr]">
        {purityBar(t.leftChild, split.left, criterion === "gini" ? split.leftGini : split.leftEntropy, split.leftShare)}

        <div className="flex flex-col justify-center rounded-lg border-2 border-accent/30 bg-accent-soft/40 p-3 text-center">
          <div className="text-[11px] text-foreground-muted">{criterion === "gini" ? t.parentGini : t.parentEntropy}</div>
          <div className="font-mono text-lg font-semibold">{parent.toFixed(3)}</div>
          <div className="my-1 text-[11px] text-foreground-faint">{t.subtractChildren}</div>
          <div className="text-[11px] text-foreground-muted">
            = {split.leftShare.toFixed(2)} × {Math.max(0, split.leftShare > 0 ? (criterion === "gini" ? split.leftGini : split.leftEntropy) : 0).toFixed(3)}
            {" + "}
            {split.rightShare.toFixed(2)} × {(criterion === "gini" ? split.rightGini : split.rightEntropy).toFixed(3)}
          </div>
          <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-white/70">
            <div className="h-full bg-success" style={{ width: `${(1 - metric / maxGain) * 100}%` }} />
          </div>
          <div className="mt-1 font-mono text-sm font-bold text-accent">
            {t.infoGain(gain.toFixed(3))}
          </div>
        </div>

        {purityBar(t.rightChild, split.right, criterion === "gini" ? split.rightGini : split.rightEntropy, split.rightShare)}
      </div>

      <div className="mt-4 rounded-lg border border-border bg-surface-subtle/40 px-3 py-2 text-[11px] leading-relaxed text-foreground-muted">
        <b className="text-foreground">{t.observeLabel}</b>
        {t.observeBody}
      </div>
    </div>
  );
}
