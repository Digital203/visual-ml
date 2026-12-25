"use client";

import { useMemo, useRef, useState } from "react";
import { mulberry32, gaussian } from "@/lib/ml/linalg";
import { knnQuery, knnPredict, type KnnPoint } from "@/lib/ml/knn";
import { useLocale } from "@/lib/i18n/provider";

const T = {
  zh: {
    hint: "移动查询点（十字）：背景 = KNN 对全平面的分类，圆环 = 当前 K 邻域",
    aria: "KNN 邻域与决策边界",
    kLabel: "邻居数 K",
    kAria: "K 值",
    queryCoords: "查询点坐标",
    radius: "邻域半径（第 K 近）",
    votes: "投票结果",
    predicted: (label: number | string) => `预测类别 ${label}`,
    reshuffle: "换一批数据",
    noteBold: "观察什么：",
    note: "K=1 时决策边界紧贴每个样本、呈锯齿状（过拟合）； K 增大后边界变平滑、区域变大（更平滑但可能欠拟合）。把查询点拖到两类交界处， 微调 K 看投票结果如何翻转——这正是 KNN「记忆 vs 泛化」的权衡。",
  },
  en: {
    hint: "Move the query point (crosshair): background = KNN classification over the whole plane, ring = current K-neighbourhood",
    aria: "KNN neighbourhood and decision boundary",
    kLabel: "Neighbours K",
    kAria: "K value",
    queryCoords: "Query point",
    radius: "Neighbourhood radius (K-th nearest)",
    votes: "Vote result",
    predicted: (label: number | string) => `Predicted class ${label}`,
    reshuffle: "New data",
    noteBold: "What to look for: ",
    note: "With K=1 the boundary hugs every point and is jagged (overfitting). As K grows the boundary smooths out and regions grow larger (smoother, possibly underfitting). Drag the query point to a boundary and nudge K to watch the vote flip — this is the memorise-vs-generalise trade-off of KNN.",
  },
} as const;

const SIZE = 420;
const DOMAIN = 3.2;
const COLORS = ["#2b46c8", "#e0662a"];

const toPx = (x: number, y: number): [number, number] => [
  ((x + DOMAIN) / (2 * DOMAIN)) * SIZE,
  ((DOMAIN - y) / (2 * DOMAIN)) * SIZE,
];
const toWorld = (px: number, py: number): [number, number] => [
  (px / SIZE) * 2 * DOMAIN - DOMAIN,
  DOMAIN - (py / SIZE) * 2 * DOMAIN,
];

function genPoints(seed: number): KnnPoint[] {
  const rand = mulberry32(seed);
  const pts: KnnPoint[] = [];
  const centers = [
    [-1.4, 1.2, 0],
    [1.3, 1.0, 1],
    [0, -1.5, 0],
    [1.6, -1.3, 1],
    [-1.6, -0.6, 1],
  ] as const;
  for (const [cx, cy, label] of centers) {
    for (let i = 0; i < 14; i++) {
      pts.push({
        x: gaussian(rand, cx, 0.42),
        y: gaussian(rand, cy, 0.42),
        label: label as 0 | 1,
      });
    }
  }
  return pts;
}

export function KnnExplorer() {
  const { locale } = useLocale();
  const t = T[locale];
  const [seed, setSeed] = useState(4);
  const [k, setK] = useState(5);
  const [query, setQuery] = useState<[number, number] | null>([0.1, 0.2]);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const points = useMemo(() => genPoints(seed), [seed]);
  const neighbors = useMemo(
    () => (query ? knnQuery(points, query[0], query[1], k) : []),
    [points, query, k]
  );
  const pred = useMemo(
    () => (query ? knnPredict(points, query[0], query[1], k) : null),
    [points, query, k]
  );

  // decision boundary grid (recomputed on k/seed change; coarse for speed)
  const grid = useMemo(() => {
    const RES = 44;
    const cell = SIZE / RES;
    const out: { x: number; y: number; label: 0 | 1; mix: number }[] = [];
    for (let i = 0; i < RES; i++) {
      for (let j = 0; j < RES; j++) {
        const [wx, wy] = toWorld((i + 0.5) * cell, (j + 0.5) * cell);
        const sorted = points
          .map((p) => ({ label: p.label, d: (p.x - wx) ** 2 + (p.y - wy) ** 2 }))
          .sort((a, b) => a.d - b.d)
          .slice(0, k);
        const votes1 = sorted.filter((s) => s.label === 1).length;
        out.push({ x: i * cell, y: j * cell, label: votes1 * 2 > k ? 1 : 0, mix: votes1 / k });
      }
    }
    return out;
  }, [points, k]);

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.buttons !== 1 && e.type !== "pointerdown" && e.type !== "pointermove") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * SIZE;
    const py = ((e.clientY - rect.top) / rect.height) * SIZE;
    setQuery(toWorld(px, py));
  };

  const onDown = (e: React.PointerEvent<SVGSVGElement>) => {
    // capture so a touch drag keeps tracking after the finger leaves the svg
    e.currentTarget.setPointerCapture?.(e.pointerId);
    onMove(e);
  };

  const votes0 = neighbors.filter((n) => n.point.label === 0).length;

  return (
    <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,430px)_minmax(0,1fr)]">
        <div>
          <div className="mb-1.5 text-xs font-semibold">{t.hint}</div>
          <svg
            ref={svgRef}
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            className="w-full cursor-crosshair touch-none rounded-lg border border-border select-none"
            onPointerMove={onMove}
            onPointerDown={onDown}
            role="img"
            aria-label={t.aria}
          >
            {grid.map((g, i) => {
              const base = g.label === 0 ? [43, 70, 200] : [224, 102, 42];
              const alpha = 0.08 + Math.abs(g.mix - 0.5) * 0.24;
              return (
                <rect
                  key={i}
                  x={g.x}
                  y={g.y}
                  width={SIZE / 44 + 0.6}
                  height={SIZE / 44 + 0.6}
                  fill={`rgba(${base[0]},${base[1]},${base[2]},${alpha})`}
                />
              );
            })}

            {/* k-radius circle */}
            {query && pred && pred.radius > 0 && (
              <circle
                cx={toPx(query[0], query[1])[0]}
                cy={toPx(query[0], query[1])[1]}
                r={(pred.radius / (2 * DOMAIN)) * SIZE}
                fill="none"
                stroke="#0f172a"
                strokeWidth="1.4"
                strokeDasharray="5 4"
                opacity="0.6"
              />
            )}

            {/* data points with neighbor links */}
            {neighbors.map((n, i) => {
              const [px, py] = toPx(n.point.x, n.point.y);
              const [qx, qy] = query ? toPx(query[0], query[1]) : [0, 0];
              return (
                <line
                  key={`l-${i}`}
                  x1={qx}
                  y1={qy}
                  x2={px}
                  y2={py}
                  stroke={COLORS[n.point.label]}
                  strokeWidth="1.6"
                  opacity="0.75"
                />
              );
            })}
            {points.map((p, i) => {
              const [px, py] = toPx(p.x, p.y);
              const isN = neighbors.some((n) => n.point === p);
              return (
                <circle
                  key={i}
                  cx={px}
                  cy={py}
                  r={isN ? 6 : 4}
                  fill={COLORS[p.label]}
                  stroke={isN ? "#0f172a" : "#ffffff"}
                  strokeWidth={isN ? 1.8 : 1.2}
                />
              );
            })}

            {/* query point */}
            {query && (
              <g pointerEvents="none">
                {(() => {
                  const [qx, qy] = toPx(query[0], query[1]);
                  return (
                    <>
                      <line x1={qx - 9} y1={qy} x2={qx + 9} y2={qy} stroke="#0f172a" strokeWidth="2.4" />
                      <line x1={qx} y1={qy - 9} x2={qx} y2={qy + 9} stroke="#0f172a" strokeWidth="2.4" />
                      <circle cx={qx} cy={qy} r="9" fill="none" stroke={pred ? COLORS[pred.label] : "#0f172a"} strokeWidth="2.6" />
                    </>
                  );
                })()}
              </g>
            )}
          </svg>
        </div>

        <div className="space-y-4">
          <div>
            <div className="mb-1.5 flex justify-between text-xs">
              <span className="font-medium text-foreground-muted">{t.kLabel}</span>
              <span className="font-mono">{k}</span>
            </div>
            <input
              type="range"
              className="vml-slider"
              min={1}
              max={21}
              step={2}
              value={k}
              onChange={(e) => setK(Number(e.target.value))}
              aria-label={t.kAria}
            />
            <div className="mt-1 flex gap-1.5">
              {[1, 3, 5, 11, 21].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setK(v)}
                  className={`rounded border px-2 py-0.5 text-[11px] ${
                    k === v ? "border-accent bg-accent-soft text-accent" : "border-border text-foreground-muted"
                  }`}
                >
                  K={v}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg border border-border bg-surface-subtle/60 px-2.5 py-2">
              <div className="text-[10px] text-foreground-faint">{t.queryCoords}</div>
              <div className="mt-0.5 font-mono text-sm">
                {query ? `(${query[0].toFixed(2)}, ${query[1].toFixed(2)})` : "—"}
              </div>
            </div>
            <div className="rounded-lg border border-border bg-surface-subtle/60 px-2.5 py-2">
              <div className="text-[10px] text-foreground-faint">{t.radius}</div>
              <div className="mt-0.5 font-mono text-sm">{pred ? pred.radius.toFixed(2) : "—"}</div>
            </div>
          </div>

          {/* vote display */}
          <div className="rounded-lg border border-border bg-surface p-3">
            <div className="mb-2 text-xs font-semibold">{t.votes}</div>
            <div className="flex items-center gap-3">
              <div className="flex h-6 flex-1 overflow-hidden rounded">
                <div
                  className="flex items-center justify-center text-[11px] font-semibold text-white transition-all"
                  style={{ width: `${(votes0 / Math.max(neighbors.length, 1)) * 100}%`, background: COLORS[0] }}
                >
                  {votes0}
                </div>
                <div
                  className="flex items-center justify-center text-[11px] font-semibold text-white transition-all"
                  style={{ width: `${((neighbors.length - votes0) / Math.max(neighbors.length, 1)) * 100}%`, background: COLORS[1] }}
                >
                  {neighbors.length - votes0}
                </div>
              </div>
              <span
                className="rounded-md px-2.5 py-1 text-xs font-bold text-white"
                style={{ background: pred ? COLORS[pred.label] : "#a1a1aa" }}
              >
                {t.predicted(pred?.label ?? "?")}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSeed((s) => s + 1)}
            className="rounded-md border border-border px-3 py-1.5 text-xs text-foreground-muted hover:border-border-strong"
          >
            {t.reshuffle}
          </button>

          <div className="rounded-lg border border-border bg-surface-subtle/40 px-3 py-2 text-[11px] leading-relaxed text-foreground-muted">
            <b className="text-foreground">{t.noteBold}</b>
            {t.note}
          </div>
        </div>
      </div>
    </div>
  );
}
