"use client";

import { useMemo, useState } from "react";
import { mulberry32, gaussian } from "@/lib/ml/linalg";
import { totalBce, accuracy, type ProbPoint } from "@/lib/ml/classify";
import { useLocale } from "@/lib/i18n/provider";

const W = 400;
const H = 300;
const X_MIN = -3;
const X_MAX = 3;
const Y_MIN = -3;
const Y_MAX = 3;

const T = {
  zh: {
    scatterCaption:
      "样本散点：颜色 = 模型预测概率 P(y=1)（白 → 橙），形状边框 = 真实标签（蓝=0，黄=1）",
    svgAria: "逻辑回归决策边界交互图",
    boundaryHint: "P=0.5 边界",
    slopeHandle: "斜率",
    interceptHandle: "截距",
    slopeLabel: "斜率 m",
    interceptLabel: "截距 c",
    slopeAria: "斜率",
    interceptAria: "截距",
    newData: "换一批数据",
    sigmoidCaption: "同一个 z 经过 Sigmoid：σ(z) = 1 / (1 + e⁻ᶻ)",
    zAxisCaption: "z（离边界的带符号距离×强度）",
    hoverHint: "悬停或点击左侧任意样本点，查看它的 z 与 σ(z)",
    zToP: (z: string, p: string) => `z=${z} → P=${p}`,
    bceCaption: (label: number | string, pl: number | string) => `BCE 损失函数：label=${label} 时 −log(P${pl})`,
    pAxisCaption: "预测 P",
    lossCaption: "损失（截断于 4.0）",
    lossValue: (v: string) => `loss = ${v}`,
    meanBceCaption: "平均 BCE 损失（要最小化）",
    accCaption: "准确率（P≥0.5 判定）",
    observeLabel: "观察什么：",
    observe1:
      "拖动蓝色「斜率」或橙色「截距」手柄，四个视图同步变化——散点重新着色、 sigmoid 与 BCE 上的点移动、总损失改变。目标：让",
    observeHl: "平均 BCE 最小",
    observe2:
      "。 你会发现「损失最低的边界」和「准确率最高的边界」几乎一致，但损失的梯度信息更平滑、可用于学习。",
  },
  en: {
    scatterCaption:
      "Sample scatter: color = predicted probability P(y=1) (white → orange), outline = true label (blue = 0, amber = 1)",
    svgAria: "Logistic regression decision boundary interactive diagram",
    boundaryHint: "P=0.5 boundary",
    slopeHandle: "Slope",
    interceptHandle: "Bias",
    slopeLabel: "Slope m",
    interceptLabel: "Bias c",
    slopeAria: "Slope",
    interceptAria: "Bias",
    newData: "New sample",
    sigmoidCaption: "The same z through a Sigmoid: σ(z) = 1 / (1 + e⁻ᶻ)",
    zAxisCaption: "z (signed distance to the boundary × strength)",
    hoverHint: "Hover or tap any sample on the left to see its z and σ(z)",
    zToP: (z: string, p: string) => `z=${z} → P=${p}`,
    bceCaption: (label: number | string, pl: number | string) => `BCE loss: label=${label} → −log(P${pl})`,
    pAxisCaption: "Predicted P",
    lossCaption: "Loss (clamped at 4.0)",
    lossValue: (v: string) => `loss = ${v}`,
    meanBceCaption: "Mean BCE loss (minimize this)",
    accCaption: "Accuracy (threshold P≥0.5)",
    observeLabel: "What to look for: ",
    observe1:
      "Drag the blue \"Slope\" or the orange \"Bias\" handle and all four views change together — the scatter is recolored, the points on the sigmoid and BCE curves move, the total loss changes. Goal: make the",
    observeHl: "mean BCE as small as possible",
    observe2:
      ". You will find that the lowest-loss boundary and the highest-accuracy boundary nearly coincide, yet the loss gives smoother gradient information you can actually learn from.",
  },
} as const;

const toPx = (x: number, y: number): [number, number] => [
  ((x - X_MIN) / (X_MAX - X_MIN)) * W,
  H - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * H,
];

function genPoints(seed: number, n = 34): ProbPoint[] {
  const rand = mulberry32(seed);
  const pts: ProbPoint[] = [];
  for (let i = 0; i < n; i++) {
    const label: 0 | 1 = i % 2 === 0 ? 0 : 1;
    // true boundary y = 0.5x + 0.2, labels above/below
    const x = gaussian(rand, 0, 1.3);
    const edge = 0.5 * x + 0.2;
    const off = Math.abs(gaussian(rand, 0, 0.5)) + 0.15;
    const y = label === 1 ? edge + off : edge - off;
    if (y < Y_MIN + 0.2 || y > Y_MAX - 0.2) continue;
    pts.push({ x, y, label });
  }
  return pts;
}

export function SigmoidLab() {
  const { locale } = useLocale();
  const t = T[locale];
  const [slope, setSlope] = useState(0);
  const [intercept, setIntercept] = useState(0);
  const [seed, setSeed] = useState(5);
  const points = useMemo(() => genPoints(seed), [seed]);
  const { per, mean } = useMemo(() => totalBce(points, slope, intercept), [points, slope, intercept]);
  const acc = useMemo(() => accuracy(points, slope, intercept), [points, slope, intercept]);

  // drag state: track which handle (slope at x=-2.4, intercept at x=0)
  const [drag, setDrag] = useState<"slope" | "intercept" | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drag) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const py = ((e.clientY - rect.top) / rect.height) * H;
    const wx = X_MIN + (px / W) * (X_MAX - X_MIN);
    const wy = Y_MIN + ((H - py) / H) * (Y_MAX - Y_MIN);
    if (drag === "slope") {
      // pivot on the y-axis (0, intercept); slope = rise / run from pivot to cursor
      if (Math.abs(wx) > 0.15) {
        setSlope(Math.max(-3, Math.min(3, (wy - intercept) / wx)));
      }
    } else {
      setIntercept(Math.max(-3, Math.min(3, wy)));
    }
  };

  const startDrag = (which: "slope" | "intercept", e: React.PointerEvent<SVGGElement>) => {
    // capture on the svg so a touch drag keeps tracking outside the handle
    e.currentTarget.ownerSVGElement?.setPointerCapture?.(e.pointerId);
    setDrag(which);
  };

  const yAt = (x: number) => slope * x + intercept;
  const [lx1, ly1] = toPx(X_MIN, yAt(X_MIN));
  const [lx2, ly2] = toPx(X_MAX, yAt(X_MAX));
  const [shx, shy] = toPx(-2.2, yAt(-2.2));
  const [ihx, ihy] = toPx(0, intercept);

  // sigmoid mini curve for hovered point
  const hoverPoint = hovered !== null ? per[hovered] : null;

  return (
    <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
        {/* scatter with probability coloring */}
        <div>
          <div className="mb-1.5 text-xs font-semibold">{t.scatterCaption}</div>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full touch-none rounded-lg border border-border bg-white select-none"
            onPointerMove={onPointerMove}
            onPointerUp={() => setDrag(null)}
            onPointerLeave={() => setDrag(null)}
            role="img"
            aria-label={t.svgAria}
          >
            {/* faint grid */}
            {[-2, -1, 0, 1, 2].map((g) => {
              const [gx] = toPx(g, 0);
              const [, gy] = toPx(0, g);
              return (
                <g key={g}>
                  <line x1={gx} y1={0} x2={gx} y2={H} stroke="#f0f0ee" strokeWidth="1" />
                  <line x1={0} y1={gy} x2={W} y2={gy} stroke="#f0f0ee" strokeWidth="1" />
                </g>
              );
            })}
            {/* decision line + p=0.5 */}
            <line x1={lx1} y1={ly1} x2={lx2} y2={ly2} stroke="#2b46c8" strokeWidth="2.2" />
            <text x={W - 6} y={ly2 - 6} fontSize="10" textAnchor="end" fill="#2b46c8">
              {t.boundaryHint}
            </text>

            {per.map((d, i) => {
              const [px, py] = toPx(d.point.x, d.point.y);
              const r = 40 + (200 - 40) * (1 - d.p);
              const g = 58 + (102 - 58) * d.p;
              const b = 200 + (42 - 200) * d.p;
              const stroke = d.point.label === 1 ? "#f59e0b" : "#2563eb";
              return (
                <circle
                  key={i}
                  cx={px}
                  cy={py}
                  r={hovered === i ? 8 : 6}
                  fill={`rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`}
                  stroke={stroke}
                  strokeWidth={2}
                  style={{ cursor: "pointer" }}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "touch") setHovered(i);
                  }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setHovered(i);
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType !== "touch") {
                      setHovered((cur) => (cur === i ? null : cur));
                    }
                  }}
                />
              );
            })}

            {/* handles */}
            <g style={{ cursor: "ew-resize" }} onPointerDown={(e) => startDrag("slope", e)}>
              <circle cx={shx} cy={shy} r="10" fill="#2b46c8" fillOpacity="0.18" stroke="#2b46c8" strokeWidth="1.6" />
              <text x={shx} y={shy + 3.5} fontSize="9" textAnchor="middle" fill="#2b46c8" fontWeight="700">{t.slopeHandle}</text>
            </g>
            <g style={{ cursor: "ns-resize" }} onPointerDown={(e) => startDrag("intercept", e)}>
              <circle cx={ihx} cy={ihy} r="10" fill="#e0662a" fillOpacity="0.18" stroke="#e0662a" strokeWidth="1.6" />
              <text x={ihx} y={ihy + 3.5} fontSize="9" textAnchor="middle" fill="#e0662a" fontWeight="700">{t.interceptHandle}</text>
            </g>
          </svg>
          <div className="mt-2 flex flex-wrap items-center gap-4 text-xs">
            <label className="flex items-center gap-2">
              <span className="text-foreground-muted">{t.slopeLabel}</span>
              <input
                type="range"
                className="vml-slider w-28"
                min={-3}
                max={3}
                step={0.05}
                value={slope}
                onChange={(e) => setSlope(Number(e.target.value))}
                aria-label={t.slopeAria}
              />
              <span className="w-12 font-mono">{slope.toFixed(2)}</span>
            </label>
            <label className="flex items-center gap-2">
              <span className="text-foreground-muted">{t.interceptLabel}</span>
              <input
                type="range"
                className="vml-slider w-28"
                min={-3}
                max={3}
                step={0.05}
                value={intercept}
                onChange={(e) => setIntercept(Number(e.target.value))}
                aria-label={t.interceptAria}
              />
              <span className="w-12 font-mono">{intercept.toFixed(2)}</span>
            </label>
            <button
              type="button"
              onClick={() => setSeed((s) => s + 1)}
              className="rounded-md border border-border px-2.5 py-1 text-xs text-foreground-muted hover:border-border-strong"
            >
              {t.newData}
            </button>
          </div>
        </div>

        {/* linked panels */}
        <div className="space-y-4">
          {/* sigmoid curve with hovered point */}
          <div className="rounded-lg border border-border bg-surface p-3">
            <div className="mb-1.5 text-xs font-semibold">
              {t.sigmoidCaption}
            </div>
            <svg viewBox="0 0 320 150" className="w-full">
              <line x1="20" y1="130" x2="310" y2="130" stroke="#a1a1aa" strokeWidth="0.8" />
              <line x1="20" y1="10" x2="20" y2="130" stroke="#a1a1aa" strokeWidth="0.8" />
              <text x="308" y="143" fontSize="9" textAnchor="end" fill="#71717a">{t.zAxisCaption}</text>
              <text x="24" y="16" fontSize="9" fill="#71717a">σ(z)</text>
              <line x1="20" y1="40" x2="310" y2="40" stroke="#d4d4d8" strokeDasharray="3 3" strokeWidth="0.8" />
              <text x="310" y="36" fontSize="8" textAnchor="end" fill="#a1a1aa">1.0</text>
              <text x="310" y="128" fontSize="8" textAnchor="end" fill="#a1a1aa">0.0</text>
              {(() => {
                const pts: string[] = [];
                for (let i = 0; i <= 100; i++) {
                  const z = -6 + (12 * i) / 100;
                  const s = 1 / (1 + Math.exp(-z));
                  const x = 20 + ((z + 6) / 12) * 290;
                  const y = 130 - s * 90;
                  pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
                }
                return <polyline points={pts.join(" ")} fill="none" stroke="#7a3fc4" strokeWidth="2" />;
              })()}
              {hoverPoint &&
                (() => {
                  const z = Math.max(-6, Math.min(6, hoverPoint.p !== undefined ? Math.log(hoverPoint.p / (1 - hoverPoint.p)) : 0));
                  const x = 20 + ((z + 6) / 12) * 290;
                  const y = 130 - hoverPoint.p * 90;
                  return (
                    <g>
                      <line x1={20} y1={y} x2={x} y2={y} stroke="#e0662a" strokeDasharray="3 2" strokeWidth="1" />
                      <circle cx={x} cy={y} r="5" fill="#e0662a" stroke="#fff" strokeWidth="1.5" />
                      <text x={Math.min(x + 8, 250)} y={y - 8} fontSize="10" fill="#e0662a" fontWeight="600">
                        {t.zToP(z.toFixed(2), hoverPoint.p.toFixed(2))}
                      </text>
                    </g>
                  );
                })()}
              {!hoverPoint && (
                <text x="160" y="70" fontSize="10" textAnchor="middle" fill="#a1a1aa">
                  {t.hoverHint}
                </text>
              )}
            </svg>
          </div>

          {/* BCE curve */}
          <div className="rounded-lg border border-border bg-surface p-3">
            <div className="mb-1.5 text-xs font-semibold">
              {t.bceCaption(hoverPoint ? hoverPoint.point.label : "?", hoverPoint?.point.label ?? 1)}
            </div>
            <svg viewBox="0 0 320 150" className="w-full">
              <line x1="20" y1="130" x2="310" y2="130" stroke="#a1a1aa" strokeWidth="0.8" />
              <line x1="20" y1="10" x2="20" y2="130" stroke="#a1a1aa" strokeWidth="0.8" />
              <text x="308" y="143" fontSize="9" textAnchor="end" fill="#71717a">{t.pAxisCaption}</text>
              {(() => {
                const label = hoverPoint ? hoverPoint.point.label : 1;
                const pts: string[] = [];
                for (let i = 1; i <= 99; i++) {
                  const p = i / 100;
                  const l = -(label * Math.log(p) + (1 - label) * Math.log(1 - p));
                  const x = 20 + p * 290;
                  const y = Math.min(130, 130 - Math.min(l, 4) * 30);
                  pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
                }
                return <polyline points={pts.join(" ")} fill="none" stroke="#0e8a7d" strokeWidth="2" />;
              })()}
              {hoverPoint &&
                (() => {
                  const p = Math.max(0.001, Math.min(0.999, hoverPoint.p));
                  const x = 20 + p * 290;
                  const y = Math.min(130, 130 - Math.min(hoverPoint.loss, 4) * 30);
                  return (
                    <g>
                      <circle cx={x} cy={y} r="5" fill="#e0662a" stroke="#fff" strokeWidth="1.5" />
                      <text x={Math.min(x + 8, 240)} y={Math.max(y - 8, 18)} fontSize="10" fill="#e0662a" fontWeight="600">
                        {t.lossValue(hoverPoint.loss.toFixed(3))}
                      </text>
                    </g>
                  );
                })()}
              <text x="24" y="16" fontSize="9" fill="#71717a">{t.lossCaption}</text>
            </svg>
          </div>

          {/* metrics */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg border border-border bg-surface-subtle/60 px-2.5 py-2">
              <div className="text-[10px] text-foreground-faint">{t.meanBceCaption}</div>
              <div className="mt-0.5 font-mono text-sm">{mean.toFixed(3)}</div>
            </div>
            <div className="rounded-lg border border-border bg-surface-subtle/60 px-2.5 py-2">
              <div className="text-[10px] text-foreground-faint">{t.accCaption}</div>
              <div className="mt-0.5 font-mono text-sm">{(acc * 100).toFixed(0)}%</div>
            </div>
          </div>
          <div className="rounded-lg border border-border bg-surface-subtle/40 px-3 py-2 text-[11px] leading-relaxed text-foreground-muted">
            <b className="text-foreground">{t.observeLabel}</b>
            {t.observe1}
            <span className="text-accent">{t.observeHl}</span>
            {t.observe2}
          </div>
        </div>
      </div>
    </div>
  );
}
