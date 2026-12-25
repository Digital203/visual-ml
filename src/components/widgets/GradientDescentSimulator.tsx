"use client";

import { useEffect, useMemo, useState } from "react";
import {
  SURFACES,
  getSurface,
  runGradientDescent,
} from "@/lib/ml/gradient-descent";
import { Play, Pause, RotateCcw, StepForward } from "lucide-react";
import { useLocale } from "@/lib/i18n/provider";

const SIZE = 460;
const PAD = 42;

const T = {
  zh: {
    surfaceLabel: "损失曲面",
    clickHint: "点击图中任意位置可以设置初始点。",
    svgLabel: "损失曲面与梯度下降轨迹",
    lr: "学习率 η",
    lrAria: "学习率",
    numSteps: "更新步数",
    progress: "显示步进度",
    pause: "暂停",
    replay: "从头播放",
    play: "播放",
    stepOnce: "单步",
    reset: "重置",
    mCurStep: "当前步",
    mLoss: "损失 f(w₁,w₂)",
    mW1: "w₁",
    mW2: "w₂",
    mGrad: "‖∇f‖",
    mFinalLoss: "最终损失",
    diverged: "发散：学习率过大，损失超过数值上限，迭代已终止。",
    updateRule: "更新规则：w ← w − η∇f(w)，其中 ∇f = (∂f/∂w₁, ∂f/∂w₂)",
    lossCurveHeading: "损失曲线 L(t)（悬停或点击曲线查看每一步的数值）",
    iterAxis: "迭代步",
    surfaces: {
      quadratic: "二次曲面（碗状）",
      rosenbrock: "Rosenbrock 香蕉谷",
      saddle: "鞍点曲面",
      himmelblau: "Himmelblau 多极值函数",
    } as Record<string, string>,
    descById: {
      quadratic:
        "f(w1, w2) = 0.5·w1² + 2·w2²。一个简单的凸二次函数，梯度线性依赖于参数，适合观察学习率的影响。",
      rosenbrock:
        "f(w1, w2) = (1 − w1)² + 100·(w2 − w1²)²。经典的病态优化测试函数，存在一条狭窄的弯曲山谷，对学习率非常敏感。",
      saddle:
        "f(w1, w2) = w1² − w2²。沿 w1 方向是极小，沿 w2 方向是极大。鞍点附近梯度很小，是理解高维非凸优化的好例子。",
      himmelblau:
        "f(w1, w2) = (w1² + w2 − 11)² + (w1 + w2² − 7)²。它有四个等高的局部极小值，最终收敛到哪一个取决于初始位置。",
    } as Record<string, string>,
  },
  en: {
    surfaceLabel: "Loss surface",
    clickHint: "Click anywhere in the plot to set the starting point.",
    svgLabel: "Loss surface with gradient descent trajectory",
    lr: "Learning rate η",
    lrAria: "Learning rate",
    numSteps: "Update steps",
    progress: "Playback position",
    pause: "Pause",
    replay: "Replay",
    play: "Play",
    stepOnce: "Step",
    reset: "Reset",
    mCurStep: "Current step",
    mLoss: "Loss f(w₁,w₂)",
    mW1: "w₁",
    mW2: "w₂",
    mGrad: "‖∇f‖",
    mFinalLoss: "Final loss",
    diverged: "Diverged: the learning rate is too large, the loss exceeded the numeric limit, and iteration stopped.",
    updateRule: "Update rule: w ← w − η∇f(w), where ∇f = (∂f/∂w₁, ∂f/∂w₂)",
    lossCurveHeading: "Loss curve L(t) (hover or tap the curve to read each step)",
    iterAxis: "iteration",
    surfaces: {
      quadratic: "Quadratic bowl",
      rosenbrock: "Rosenbrock valley",
      saddle: "Saddle point",
      himmelblau: "Himmelblau",
    } as Record<string, string>,
    descById: {
      quadratic:
        "f(w1, w2) = 0.5·w1² + 2·w2². A simple convex quadratic whose gradient depends linearly on the parameters — ideal for studying the effect of the learning rate.",
      rosenbrock:
        "f(w1, w2) = (1 − w1)² + 100·(w2 − w1²)². The classic ill-conditioned test function: a long, narrow curved valley, extremely sensitive to the learning rate.",
      saddle:
        "f(w1, w2) = w1² − w2². A minimum along w1 and a maximum along w2. Gradients vanish near the saddle point — a good example for understanding high-dimensional non-convex optimization.",
      himmelblau:
        "f(w1, w2) = (w1² + w2 − 11)² + (w1 + w2² − 7)². Four equal-depth local minima; which one you converge to depends on the starting position.",
    } as Record<string, string>,
  },
} as const;

function colorForLoss(t: number): string {
  // t in [0,1]: 0 = low (deep blue-ish green), 1 = high (warm)
  const clamped = Math.max(0, Math.min(1, t));
  const stops = [
    [232, 240, 254], // pale blue (low)
    [191, 219, 254],
    [253, 224, 180],
    [251, 146, 60],
    [185, 28, 28],
  ];
  const pos = clamped * (stops.length - 1);
  const i = Math.floor(pos);
  const f = pos - i;
  const a = stops[i];
  const b = stops[Math.min(i + 1, stops.length - 1)];
  const c = a.map((v, k) => Math.round(v + (b[k] - v) * f));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

export function GradientDescentSimulator() {
  const { locale } = useLocale();
  const t = T[locale];
  const [surfaceId, setSurfaceId] = useState("quadratic");
  const surface = useMemo(() => getSurface(surfaceId), [surfaceId]);

  const [lr, setLr] = useState(surface.defaultLr);
  const [numSteps, setNumSteps] = useState(30);
  const [start, setStart] = useState<[number, number]>(surface.start);
  const [visibleStep, setVisibleStep] = useState(30);
  const [playing, setPlaying] = useState(false);
  const [lossHover, setLossHover] = useState<number | null>(null);

  const result = useMemo(
    () => runGradientDescent(surface, start, lr, numSteps),
    [surface, start, lr, numSteps]
  );

  const steps = result.steps;
  const shown = useMemo(
    () => steps.slice(0, Math.min(visibleStep + 1, steps.length)),
    [steps, visibleStep]
  );
  const current = shown[shown.length - 1];

  // Choose a color scale range using sampled losses (robust to outliers)
  const lossRange = useMemo(() => {
    const vals: number[] = [];
    const N = 40;
    for (let i = 0; i <= N; i++) {
      for (let j = 0; j <= N; j++) {
        const w1 = surface.range[0] + ((surface.range[1] - surface.range[0]) * i) / N;
        const w2 = surface.range[0] + ((surface.range[1] - surface.range[0]) * j) / N;
        const v = surface.f(w1, w2);
        if (Number.isFinite(v)) vals.push(v);
      }
    }
    vals.sort((a, b) => a - b);
    const lo = vals[0] ?? 0;
    const hi = vals[Math.floor(vals.length * 0.9)] ?? 1;
    return { lo, hi: Math.max(hi, lo + 1e-6) };
  }, [surface]);

  const grid = useMemo(() => {
    const N = 46;
    const cells: { x: number; y: number; w: number; h: number; color: string }[] = [];
    const span = surface.range[1] - surface.range[0];
    const cell = SIZE / N;
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        const w1 = surface.range[0] + (span * (i + 0.5)) / N;
        const w2 = surface.range[1] - (span * (j + 0.5)) / N; // y flipped
        const v = surface.f(w1, w2);
        const t =
          (Math.log1p(Math.max(v, 0) - lossRange.lo) /
            Math.max(Math.log1p(lossRange.hi - lossRange.lo), 1e-6));
        cells.push({
          x: i * cell,
          y: j * cell,
          w: cell + 0.6,
          h: cell + 0.6,
          color: colorForLoss(Number.isFinite(t) ? t : 1),
        });
      }
    }
    return cells;
  }, [surface, lossRange]);

  const toSvg = (w1: number, w2: number): [number, number] => {
    const span = surface.range[1] - surface.range[0];
    const x = PAD + ((w1 - surface.range[0]) / span) * (SIZE - 2 * PAD);
    const y = PAD + ((surface.range[1] - w2) / span) * (SIZE - 2 * PAD);
    return [x, y];
  };

  const handleSurfaceChange = (id: string) => {
    const s = getSurface(id);
    setSurfaceId(id);
    setLr(s.defaultLr);
    setStart(s.start);
    setVisibleStep(30);
    setPlaying(false);
  };

  const handleStartClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * SIZE;
    const py = ((e.clientY - rect.top) / rect.height) * SIZE;
    const span = surface.range[1] - surface.range[0];
    const w1 = surface.range[0] + ((px - PAD) / (SIZE - 2 * PAD)) * span;
    const w2 = surface.range[1] - ((py - PAD) / (SIZE - 2 * PAD)) * span;
    setStart([w1, w2]);
    setVisibleStep(numSteps);
    setPlaying(false);
  };

  const polyline = shown
    .filter((s) => Number.isFinite(s.w1) && Number.isFinite(s.w2))
    .map((s) => toSvg(s.w1, s.w2).join(","))
    .join(" ");

  const lossPoints = useMemo(() => {
    if (shown.length === 0) return [] as { x: number; y: number; loss: number }[];
    const W = 460;
    const H = 120;
    const losses = shown.map((s) => s.loss);
    const maxL = Math.max(...losses, 1e-9);
    const minL = Math.min(...losses);
    return shown.map((s, i) => ({
      x: 10 + (i / Math.max(shown.length - 1, 1)) * (W - 20),
      y: H - 10 - ((s.loss - minL) / Math.max(maxL - minL, 1e-9)) * (H - 25),
      loss: s.loss,
    }));
  }, [shown]);

  const lossPolyline = useMemo(
    () => lossPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" "),
    [lossPoints]
  );

  const hoveredLossPoint =
    lossHover !== null && lossHover >= 0 && lossHover < lossPoints.length
      ? lossPoints[lossHover]
      : null;

  const pickLossIndex = (e: React.PointerEvent<SVGSVGElement>) => {
    if (lossPoints.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 460;
    const idx = Math.round(((px - 10) / (460 - 20)) * (lossPoints.length - 1));
    setLossHover(Math.max(0, Math.min(lossPoints.length - 1, idx)));
  };

  return (
    <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      {/* Surface selector */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-foreground-muted">{t.surfaceLabel}</span>
        {SURFACES.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => handleSurfaceChange(s.id)}
            className={`rounded-md border px-2.5 py-1 text-xs transition-colors ${
              surfaceId === s.id
                ? "border-accent bg-accent-soft font-medium text-accent"
                : "border-border bg-surface text-foreground-muted hover:border-border-strong"
            }`}
          >
            {t.surfaces[s.id]}
          </button>
        ))}
      </div>

      <p className="mb-4 text-xs leading-relaxed text-foreground-muted">
        {t.descById[surface.id] ?? surface.description}{" "}
        <span className="text-foreground-faint">{t.clickHint}</span>
      </p>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        {/* Surface plot */}
        <div>
          <svg
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            className="w-full cursor-crosshair rounded-lg border border-border"
            onClick={handleStartClick}
            role="img"
            aria-label={t.svgLabel}
          >
            {grid.map((c, i) => (
              <rect key={i} x={c.x} y={c.y} width={c.w} height={c.h} fill={c.color} />
            ))}
            {/* axes */}
            <line x1={PAD} y1={SIZE - PAD} x2={SIZE - PAD} y2={SIZE - PAD} stroke="#52525b" strokeWidth="1" opacity="0.5" />
            <line x1={PAD} y1={PAD} x2={PAD} y2={SIZE - PAD} stroke="#52525b" strokeWidth="1" opacity="0.5" />
            <text x={SIZE - PAD} y={SIZE - PAD + 18} fontSize="11" textAnchor="end" fill="#3f3f46">
              w₁
            </text>
            <text x={PAD - 22} y={PAD + 4} fontSize="11" fill="#3f3f46">
              w₂
            </text>
            {surface.optima?.map(([o1, o2], i) => {
              const [x, y] = toSvg(o1, o2);
              return (
                <g key={i}>
                  <polygon
                    points={`${x},${y - 6} ${x + 5.5},${y + 3} ${x - 5.5},${y + 3}`}
                    fill="#111827"
                    stroke="#fff"
                    strokeWidth="1"
                  />
                </g>
              );
            })}
            {/* trajectory */}
            {shown.length > 1 && (
              <polyline
                points={polyline}
                fill="none"
                stroke="#0f172a"
                strokeWidth="2"
                strokeLinejoin="round"
                opacity="0.85"
              />
            )}
            {/* step dots */}
            {shown.map((s, i) => {
              if (!Number.isFinite(s.w1) || !Number.isFinite(s.w2)) return null;
              const [x, y] = toSvg(s.w1, s.w2);
              if (x < -50 || x > SIZE + 50 || y < -50 || y > SIZE + 50) return null;
              const isCurrent = i === shown.length - 1;
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={isCurrent ? 5 : 2.4}
                  fill={isCurrent ? "#e0662a" : "#fff"}
                  stroke={isCurrent ? "#fff" : "#0f172a"}
                  strokeWidth="1.2"
                />
              );
            })}
          </svg>
          <div className="mt-1.5 flex justify-between text-[11px] text-foreground-faint">
            <span>w₁ ∈ [{surface.range[0]}, {surface.range[1]}]</span>
            <span>w₂ ∈ [{surface.range[0]}, {surface.range[1]}]</span>
          </div>
        </div>

        {/* Controls + metrics */}
        <div className="space-y-4">
          <div>
            <div className="mb-1.5 flex justify-between text-xs">
              <span className="font-medium text-foreground-muted">{t.lr}</span>
              <span className="font-mono text-foreground">{lr}</span>
            </div>
            <input
              type="range"
              className="vml-slider"
              min={0.001}
              max={1.5}
              step={0.001}
              value={lr}
              onChange={(e) => {
                setLr(Number(e.target.value));
                setPlaying(false);
                setVisibleStep(numSteps);
              }}
              aria-label={t.lrAria}
            />
            <div className="mt-1 flex gap-1.5">
              {[0.001, 0.01, 0.1, 0.5, 1.2].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => {
                    setLr(v);
                    setVisibleStep(numSteps);
                  }}
                  className={`rounded border px-1.5 py-0.5 font-mono text-[10px] ${
                    lr === v
                      ? "border-accent bg-accent-soft text-accent"
                      : "border-border text-foreground-muted hover:border-border-strong"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex justify-between text-xs">
              <span className="font-medium text-foreground-muted">{t.numSteps}</span>
              <span className="font-mono text-foreground">{numSteps}</span>
            </div>
            <input
              type="range"
              className="vml-slider"
              min={5}
              max={100}
              step={1}
              value={numSteps}
              onChange={(e) => {
                const v = Number(e.target.value);
                setNumSteps(v);
                setVisibleStep(v);
                setPlaying(false);
              }}
              aria-label={t.numSteps}
            />
          </div>

          <div>
            <div className="mb-1.5 flex justify-between text-xs">
              <span className="font-medium text-foreground-muted">{t.progress}</span>
              <span className="font-mono text-foreground">
                {Math.min(visibleStep, steps.length - 1)} / {steps.length - 1}
              </span>
            </div>
            <input
              type="range"
              className="vml-slider"
              min={0}
              max={Math.max(steps.length - 1, 0)}
              step={1}
              value={Math.min(visibleStep, Math.max(steps.length - 1, 0))}
              onChange={(e) => {
                setVisibleStep(Number(e.target.value));
                setPlaying(false);
              }}
              aria-label={t.progress}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                if (visibleStep >= steps.length - 1) setVisibleStep(0);
                setPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent-hover"
            >
              {playing ? <Pause size={13} /> : <Play size={13} />}
              {playing ? t.pause : visibleStep >= steps.length - 1 ? t.replay : t.play}
            </button>
            <button
              type="button"
              onClick={() => {
                setVisibleStep((v) => Math.min(v + 1, steps.length - 1));
                setPlaying(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs text-foreground-muted hover:border-border-strong"
            >
              <StepForward size={13} /> {t.stepOnce}
            </button>
            <button
              type="button"
              onClick={() => {
                setStart(surface.start);
                setLr(surface.defaultLr);
                setNumSteps(30);
                setVisibleStep(30);
                setPlaying(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs text-foreground-muted hover:border-border-strong"
            >
              <RotateCcw size={13} /> {t.reset}
            </button>
          </div>
          {playing && (
            <PlaybackTicker
              max={steps.length - 1}
              onTick={setVisibleStep}
              onDone={() => setPlaying(false)}
            />
          )}

          {/* Metrics */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <Metric label={t.mCurStep} value={current ? String(current.iter) : "—"} />
            <Metric
              label={t.mLoss}
              value={current ? current.loss.toExponential(3) : "—"}
            />
            <Metric
              label={t.mW1}
              value={current ? current.w1.toFixed(4) : "—"}
            />
            <Metric
              label={t.mW2}
              value={current ? current.w2.toFixed(4) : "—"}
            />
            <Metric
              label={t.mGrad}
              value={current ? current.gradNorm.toExponential(3) : "—"}
            />
            <Metric
              label={t.mFinalLoss}
              value={
                steps.length > 0
                  ? steps[steps.length - 1].loss.toExponential(3)
                  : "—"
              }
              tone={result.diverged ? "danger" : undefined}
            />
          </div>

          {result.diverged && (
            <div className="rounded-md border border-danger/25 bg-danger-soft px-3 py-2 text-xs text-danger">
              {t.diverged}
            </div>
          )}

          <div className="text-[11px] text-foreground-faint">
            {t.updateRule}
          </div>
        </div>
      </div>

      {/* Loss curve */}
      <div className="mt-5">
        <div className="mb-1.5 text-xs font-medium text-foreground-muted">
          {t.lossCurveHeading}
        </div>
        <svg
          viewBox="0 0 460 120"
          className="w-full cursor-crosshair touch-pan-y rounded-lg border border-border bg-surface-subtle select-none"
          onPointerMove={(e) => {
            if (e.pointerType !== "touch") pickLossIndex(e);
          }}
          onPointerDown={pickLossIndex}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") setLossHover(null);
          }}
        >
          <polyline
            points={lossPolyline}
            fill="none"
            stroke="#2b46c8"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {hoveredLossPoint && (
            <g pointerEvents="none">
              <line
                x1={hoveredLossPoint.x}
                y1={10}
                x2={hoveredLossPoint.x}
                y2={110}
                stroke="#1a73e8"
                strokeWidth="1"
                strokeDasharray="3 3"
              />
              <circle
                cx={hoveredLossPoint.x}
                cy={hoveredLossPoint.y}
                r="3.5"
                fill="#1a73e8"
                stroke="#fff"
                strokeWidth="1.5"
              />
              <text
                x={hoveredLossPoint.x > 330 ? hoveredLossPoint.x - 6 : hoveredLossPoint.x + 6}
                y="22"
                fontSize="9"
                textAnchor={hoveredLossPoint.x > 330 ? "end" : "start"}
                fill="#1a73e8"
              >
                {`t=${lossHover} · L=${hoveredLossPoint.loss.toExponential(2)}`}
              </text>
            </g>
          )}
          <line x1="10" y1="110" x2="450" y2="110" stroke="#a1a1aa" strokeWidth="0.8" />
          <line x1="10" y1="10" x2="10" y2="110" stroke="#a1a1aa" strokeWidth="0.8" />
          <text x="450" y="120" fontSize="9" textAnchor="end" fill="#71717a">
            {t.iterAxis}
          </text>
          <text x="14" y="18" fontSize="9" fill="#71717a">
            loss
          </text>
        </svg>
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "danger";
}) {
  return (
    <div className="rounded-lg border border-border bg-surface-subtle/60 px-2.5 py-2">
      <div className="text-[10px] text-foreground-faint">{label}</div>
      <div
        className={`mt-0.5 font-mono text-sm ${
          tone === "danger" ? "text-danger" : "text-foreground"
        }`}
      >
        {value}
      </div>
    </div>
  );
}

/** Drives the visible step increment while playing. */
function PlaybackTicker({
  max,
  onTick,
  onDone,
}: {
  max: number;
  onTick: (fn: (v: number) => number) => void;
  onDone: () => void;
}) {
  useEffect(() => {
    const id = setInterval(() => {
      onTick((v) => {
        if (v >= max) {
          clearInterval(id);
          onDone();
          return v;
        }
        return v + 1;
      });
    }, 220);
    return () => clearInterval(id);
  }, [max, onTick, onDone]);
  return null;
}
