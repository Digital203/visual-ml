"use client";

import { useCallback, useEffect, useState } from "react";
import { mulberry32, gaussian } from "@/lib/ml/linalg";
import { Play, Pause, RotateCcw, StepForward } from "lucide-react";
import { useLocale } from "@/lib/i18n/provider";

const SIZE = 420;
const DOMAIN = 4.5;
const COLORS = ["#2b46c8", "#e0662a", "#0e8a7d", "#7a3fc4", "#cf3a6b"];

const T = {
  zh: {
    svgLabel: "K-means 聚类可视化",
    kLabel: "聚类数 K",
    iters: "迭代次数",
    inertia: "Inertia（簇内平方和）",
    pause: "暂停",
    autoRun: "自动运行",
    stepOnce: "单步",
    reinit: "重新初始化",
    converged: (inertia: string) =>
      `已收敛：质心不再移动（inertia = ${inertia}）。点击「重新初始化」可换一组起点观察局部最优差异。`,
    stepsHeading: "迭代步骤",
    step1a: "分配",
    step1b: "：每个样本归入距离最近的质心所在簇（点改变颜色）。",
    step2a: "更新",
    step2b: "：每个质心移动到本簇样本的均值位置（大圆点移动）。",
    step3: "重复直到质心不再移动。虚线是质心的移动轨迹。",
  },
  en: {
    svgLabel: "K-means clustering visualization",
    kLabel: "Number of clusters K",
    iters: "Iterations",
    inertia: "Inertia (within-cluster SS)",
    pause: "Pause",
    autoRun: "Auto run",
    stepOnce: "Step",
    reinit: "Re-initialize",
    converged: (inertia: string) =>
      `Converged: centroids no longer move (inertia = ${inertia}). Click "Re-initialize" to try a different starting configuration and observe local optima.`,
    stepsHeading: "Iteration steps",
    step1a: "Assign",
    step1b: ": each sample joins the cluster of the nearest centroid (points change color).",
    step2a: "Update",
    step2b: ": each centroid moves to the mean position of its cluster's samples (large dots move).",
    step3: "Repeat until the centroids stop moving. Dashed lines trace centroid movements.",
  },
} as const;

interface Pt {
  x: number;
  y: number;
  cluster: number;
}

function makePoints(seed: number, n = 180): Pt[] {
  const rand = mulberry32(seed);
  const centers = [
    [-2.2, -1.4],
    [2.0, -0.6],
    [0.4, 2.2],
    [-0.8, 0.2],
    [2.6, 2.4],
  ];
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const c = centers[i % centers.length];
    pts.push({
      x: gaussian(rand, c[0], 0.55),
      y: gaussian(rand, c[1], 0.55),
      cluster: -1,
    });
  }
  return pts;
}

function initCentroids(points: Pt[], k: number, seed: number): [number, number][] {
  // k-means++ style: pick first at random, then weighted by distance^2
  const rand = mulberry32(seed);
  const chosen: [number, number][] = [];
  const first = points[Math.floor(rand() * points.length)];
  chosen.push([first.x, first.y]);
  while (chosen.length < k) {
    const weights = points.map((p) => {
      let minD = Infinity;
      for (const c of chosen) {
        const d = (p.x - c[0]) ** 2 + (p.y - c[1]) ** 2;
        if (d < minD) minD = d;
      }
      return minD;
    });
    const total = weights.reduce((a, b) => a + b, 0);
    let r = rand() * total;
    let idx = 0;
    for (let i = 0; i < weights.length; i++) {
      r -= weights[i];
      if (r <= 0) {
        idx = i;
        break;
      }
    }
    chosen.push([points[idx].x, points[idx].y]);
  }
  return chosen;
}

function assign(points: Pt[], centroids: [number, number][]): { pts: Pt[]; inertia: number } {
  let inertia = 0;
  const pts = points.map((p) => {
    let best = 0;
    let bestD = Infinity;
    for (let k = 0; k < centroids.length; k++) {
      const d = (p.x - centroids[k][0]) ** 2 + (p.y - centroids[k][1]) ** 2;
      if (d < bestD) {
        bestD = d;
        best = k;
      }
    }
    inertia += bestD;
    return { ...p, cluster: best };
  });
  return { pts, inertia };
}

function updateCentroids(points: Pt[], k: number, prev: [number, number][]): [number, number][] {
  return Array.from({ length: k }, (_, j) => {
    let sx = 0;
    let sy = 0;
    let cnt = 0;
    for (const p of points) {
      if (p.cluster === j) {
        sx += p.x;
        sy += p.y;
        cnt++;
      }
    }
    return cnt > 0 ? [sx / cnt, sy / cnt] : prev[j];
  });
}

function initState(k: number, seed: number) {
  const pts = makePoints(seed);
  const cs = initCentroids(pts, k, seed * 7 + 3);
  const { pts: assigned, inertia: in0 } = assign(pts, cs);
  return { pts: assigned, centroids: cs, inertia: in0 };
}

export function KMeansSimulator() {
  const { locale } = useLocale();
  const t = T[locale];
  const [k, setK] = useState(3);
  const [seed, setSeed] = useState(1);
  const [points, setPoints] = useState<Pt[]>(() => initState(3, 1).pts);
  const [centroids, setCentroids] = useState<[number, number][]>(() => initState(3, 1).centroids);
  const [iter, setIter] = useState(0);
  const [inertia, setInertia] = useState(() => initState(3, 1).inertia);
  const [trails, setTrails] = useState<[number, number][][]>([]);
  const [playing, setPlaying] = useState(false);
  const [converged, setConverged] = useState(false);

  const reset = useCallback((newSeed: number, newK: number) => {
    const st = initState(newK, newSeed);
    setPoints(st.pts);
    setCentroids(st.centroids);
    setIter(0);
    setTrails([]);
    setPlaying(false);
    setConverged(false);
    setInertia(st.inertia);
  }, []);

  /** One Lloyd iteration, pure state transition. */
  const stepOnce = useCallback(() => {
    const { pts: assigned, inertia: inVal } = assign(points, centroids);
    const nextCentroids = updateCentroids(assigned, k, centroids);
    const moved = nextCentroids.some(
      (c, j) => Math.abs(c[0] - centroids[j][0]) + Math.abs(c[1] - centroids[j][1]) > 1e-4
    );
    setPoints(assigned);
    setCentroids(nextCentroids);
    setInertia(inVal);
    setIter((i) => i + 1);
    setTrails((t) => [...t, nextCentroids.map((c) => [c[0], c[1]] as [number, number])]);
    if (!moved) {
      setConverged(true);
      setPlaying(false);
    }
    return moved;
  }, [points, centroids, k]);

  // Auto-run: re-arms whenever state changes while playing.
  useEffect(() => {
    if (!playing || converged) return;
    const id = setInterval(() => {
      stepOnce();
    }, 450);
    return () => clearInterval(id);
  }, [playing, converged, stepOnce]);

  const toSvg = (x: number, y: number): [number, number] => [
    ((x + DOMAIN) / (2 * DOMAIN)) * SIZE,
    ((DOMAIN - y) / (2 * DOMAIN)) * SIZE,
  ];

  const handleK = (newK: number) => {
    setK(newK);
    reset(seed, newK);
  };

  return (
    <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <div>
          <svg
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            className="w-full rounded-lg border border-border bg-surface-subtle/40"
            role="img"
            aria-label={t.svgLabel}
          >
            {Array.from({ length: 9 }, (_, i) => {
              const v = -DOMAIN + (2 * DOMAIN * (i + 1)) / 10;
              const [px] = toSvg(v, 0);
              const [, py] = toSvg(0, v);
              return (
                <g key={i}>
                  <line x1={px} y1={0} x2={px} y2={SIZE} stroke="#e4e4e7" strokeWidth="0.6" />
                  <line x1={0} y1={py} x2={SIZE} y2={py} stroke="#e4e4e7" strokeWidth="0.6" />
                </g>
              );
            })}

            {/* centroid trails */}
            {centroids.map((_, j) => {
              const pts = trails.map((t) => t[j]).filter(Boolean);
              if (pts.length < 2) return null;
              const line = pts
                .map((p) => toSvg(p[0], p[1]).join(","))
                .join(" ");
              return (
                <polyline
                  key={`trail-${j}`}
                  points={line}
                  fill="none"
                  stroke={COLORS[j % COLORS.length]}
                  strokeWidth="1.4"
                  strokeDasharray="3 3"
                  opacity="0.6"
                />
              );
            })}

            {/* points */}
            {points.map((p, i) => {
              const [px, py] = toSvg(p.x, p.y);
              const color = p.cluster >= 0 ? COLORS[p.cluster % COLORS.length] : "#a1a1aa";
              return <circle key={i} cx={px} cy={py} r="3.3" fill={color} opacity="0.75" />;
            })}

            {/* centroids */}
            {centroids.map((c, j) => {
              const [px, py] = toSvg(c[0], c[1]);
              return (
                <g key={`c-${j}`}>
                  <circle cx={px} cy={py} r="8" fill={COLORS[j % COLORS.length]} stroke="#fff" strokeWidth="2.5" />
                  <text
                    x={px}
                    y={py + 3.2}
                    fontSize="9"
                    textAnchor="middle"
                    fill="#fff"
                    fontWeight="700"
                    pointerEvents="none"
                  >
                    {j + 1}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="space-y-4">
          <div>
            <div className="mb-1.5 text-xs font-medium text-foreground-muted">{t.kLabel}</div>
            <div className="flex gap-1.5">
              {[2, 3, 4, 5].map((kk) => (
                <button
                  key={kk}
                  type="button"
                  onClick={() => handleK(kk)}
                  className={`rounded-md border px-3 py-1 text-xs ${
                    k === kk
                      ? "border-accent bg-accent-soft font-medium text-accent"
                      : "border-border text-foreground-muted hover:border-border-strong"
                  }`}
                >
                  K = {kk}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg border border-border bg-surface-subtle/60 px-2.5 py-2">
              <div className="text-[10px] text-foreground-faint">{t.iters}</div>
              <div className="mt-0.5 font-mono text-sm">{iter}</div>
            </div>
            <div className="rounded-lg border border-border bg-surface-subtle/60 px-2.5 py-2">
              <div className="text-[10px] text-foreground-faint">{t.inertia}</div>
              <div className="mt-0.5 font-mono text-sm">{inertia.toFixed(2)}</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              disabled={converged}
              className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent-hover disabled:opacity-40"
            >
              {playing ? <Pause size={13} /> : <Play size={13} />}
              {playing ? t.pause : t.autoRun}
            </button>
            <button
              type="button"
              onClick={() => stepOnce()}
              disabled={converged}
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs text-foreground-muted hover:border-border-strong disabled:opacity-40"
            >
              <StepForward size={13} /> {t.stepOnce}
            </button>
            <button
              type="button"
              onClick={() => {
                const next = seed + 1;
                setSeed(next);
                reset(next, k);
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs text-foreground-muted hover:border-border-strong"
            >
              <RotateCcw size={13} /> {t.reinit}
            </button>
          </div>

          {converged && (
            <div className="rounded-md border border-success/30 bg-success-soft px-3 py-2 text-xs text-success">
              {t.converged(inertia.toFixed(2))}
            </div>
          )}

          <div className="rounded-lg border border-border bg-surface-subtle/40 p-3 text-[11px] leading-relaxed text-foreground-muted">
            <div className="mb-1 text-xs font-semibold text-foreground">{t.stepsHeading}</div>
            <ol className="list-decimal space-y-1 pl-4">
              <li><b>{t.step1a}</b>{t.step1b}</li>
              <li><b>{t.step2a}</b>{t.step2b}</li>
              <li>{t.step3}</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
