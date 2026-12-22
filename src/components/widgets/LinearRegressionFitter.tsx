"use client";

import { useMemo, useState } from "react";
import {
  fitLinearOLS,
  fitLinearGD,
  mseOf,
  type Point2D,
} from "@/lib/ml/gradient-descent";
import { mulberry32, gaussian } from "@/lib/ml/linalg";
import { RotateCcw, Crosshair } from "lucide-react";
import { useLocale } from "@/lib/i18n/provider";

const W = 460;
const H = 340;
const PAD = 36;
const X_MIN = 0;
const X_MAX = 10;
const Y_MIN = -2;
const Y_MAX = 14;

const T = {
  zh: {
    svgLabel: "线性回归拟合图",
    curLine: "当前直线",
    olsLine: "OLS 最优解",
    residual: "残差",
    clickHint: "点击图中空白处可添加数据点",
    curMse: "当前 MSE",
    olsMinMse: "OLS 最小 MSE",
    slope: "斜率 w",
    intercept: "截距 b",
    gdFit: "梯度下降自动拟合",
    lr: "学习率 η",
    steps: "步数",
    useGd: (w: string, b: string) => `使用 GD 结果 (w=${w}, b=${b})`,
    jumpOls: "跳到 OLS 最优解",
    gdFinalMse: (mse: string, n: number) => `GD 最终 MSE：${mse}（${n} 步后）`,
    regen: "重新生成数据",
    mseCurveHeading: (b: string) =>
      `MSE 随斜率 w 的变化（截距固定为当前 b = ${b}）——碗形曲线的最低点对应最优斜率`,
  },
  en: {
    svgLabel: "Linear regression fitting plot",
    curLine: "Current line",
    olsLine: "OLS optimum",
    residual: "Residual",
    clickHint: "Click empty space to add data points",
    curMse: "Current MSE",
    olsMinMse: "OLS minimum MSE",
    slope: "Slope w",
    intercept: "Intercept b",
    gdFit: "Gradient descent auto-fit",
    lr: "Learning rate η",
    steps: "Steps",
    useGd: (w: string, b: string) => `Use GD result (w=${w}, b=${b})`,
    jumpOls: "Jump to OLS optimum",
    gdFinalMse: (mse: string, n: number) => `GD final MSE: ${mse} (after ${n} steps)`,
    regen: "Regenerate data",
    mseCurveHeading: (b: string) =>
      `MSE vs slope w (intercept fixed at current b = ${b}) — the bottom of the bowl-shaped curve is the optimal slope`,
  },
} as const;

function generatePoints(seed: number, n = 24): Point2D[] {
  const rand = mulberry32(seed);
  return Array.from({ length: n }, () => {
    const x = 0.4 + rand() * 9.2;
    const y = 1.2 * x + 1.5 + gaussian(rand, 0, 1.25);
    return { x, y };
  });
}

const toPx = (x: number, y: number): [number, number] => [
  PAD + ((x - X_MIN) / (X_MAX - X_MIN)) * (W - 2 * PAD),
  H - PAD - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * (H - 2 * PAD),
];

export function LinearRegressionFitter() {
  const { locale } = useLocale();
  const t = T[locale];
  const [seed, setSeed] = useState(3);
  const [points, setPoints] = useState<Point2D[]>(() => generatePoints(3));
  const [slope, setSlope] = useState(0.5);
  const [intercept, setIntercept] = useState(0);
  const [lr, setLr] = useState(0.01);
  const [steps, setSteps] = useState(200);

  const ols = useMemo(() => fitLinearOLS(points), [points]);
  const gd = useMemo(() => fitLinearGD(points, lr, steps), [points, lr, steps]);
  const currentMse = useMemo(() => mseOf(points, slope, intercept), [points, slope, intercept]);

  const regenerate = () => {
    const next = seed + 1;
    setSeed(next);
    setPoints(generatePoints(next));
  };

  const snapToOLS = () => {
    setSlope(Number(ols.slope.toFixed(3)));
    setIntercept(Number(ols.intercept.toFixed(3)));
  };

  const gdToParams = () => {
    const last = gd.history[gd.history.length - 1];
    if (last) {
      setSlope(Number(last.slope.toFixed(3)));
      setIntercept(Number(last.intercept.toFixed(3)));
    }
  };

  const lineY1 = slope * X_MIN + intercept;
  const lineY2 = slope * X_MAX + intercept;
  const [lx1, ly1] = toPx(X_MIN, lineY1);
  const [lx2, ly2] = toPx(X_MAX, lineY2);

  const [ox1, oy1] = toPx(X_MIN, ols.slope * X_MIN + ols.intercept);
  const [ox2, oy2] = toPx(X_MAX, ols.slope * X_MAX + ols.intercept);

  // MSE vs slope curve for current intercept
  const mseCurve = useMemo(() => {
    const pts: string[] = [];
    const N = 120;
    const sMin = -1.5;
    const sMax = 3;
    let minV = Infinity;
    let maxV = -Infinity;
    const vals: { s: number; v: number }[] = [];
    for (let i = 0; i <= N; i++) {
      const s = sMin + ((sMax - sMin) * i) / N;
      const v = mseOf(points, s, intercept);
      vals.push({ s, v });
      minV = Math.min(minV, v);
      maxV = Math.max(maxV, v);
    }
    const span = Math.max(maxV - minV, 1e-6);
    for (const { s, v } of vals) {
      const x = 10 + ((s - sMin) / (sMax - sMin)) * 440;
      const y = 110 - ((v - minV) / span) * 95;
      pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, [points, intercept]);

  const clickAddPoint = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const py = ((e.clientY - rect.top) / rect.height) * H;
    const x = X_MIN + ((px - PAD) / (W - 2 * PAD)) * (X_MAX - X_MIN);
    const y = Y_MIN + ((H - PAD - py) / (H - 2 * PAD)) * (Y_MAX - Y_MIN);
    if (x < X_MIN || x > X_MAX || y < Y_MIN || y > Y_MAX) return;
    setPoints((prev) => [...prev, { x, y }]);
  };

  return (
    <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div>
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full cursor-crosshair rounded-lg border border-border bg-surface-subtle/50"
            onClick={clickAddPoint}
            role="img"
            aria-label={t.svgLabel}
          >
            {/* grid */}
            {Array.from({ length: 6 }, (_, i) => {
              const y = Y_MIN + ((Y_MAX - Y_MIN) * i) / 5;
              const [, py] = toPx(X_MIN, y);
              return (
                <g key={`gy-${i}`}>
                  <line x1={PAD} y1={py} x2={W - PAD} y2={py} stroke="#e4e4e7" strokeWidth="0.7" />
                  <text x={PAD - 5} y={py + 3} fontSize="8.5" textAnchor="end" fill="#71717a">
                    {y.toFixed(0)}
                  </text>
                </g>
              );
            })}
            {Array.from({ length: 6 }, (_, i) => {
              const x = X_MIN + ((X_MAX - X_MIN) * i) / 5;
              const [px] = toPx(x, Y_MIN);
              return (
                <g key={`gx-${i}`}>
                  <line x1={px} y1={PAD} x2={px} y2={H - PAD} stroke="#e4e4e7" strokeWidth="0.7" />
                  <text x={px} y={H - PAD + 13} fontSize="8.5" textAnchor="middle" fill="#71717a">
                    {x.toFixed(0)}
                  </text>
                </g>
              );
            })}

            {/* residuals */}
            {points.map((p, i) => {
              const pred = slope * p.x + intercept;
              const [px, py] = toPx(p.x, p.y);
              const [, ppy] = toPx(p.x, pred);
              const visibleResidual = Math.abs(ppy - py) < 200;
              return visibleResidual ? (
                <line
                  key={`r-${i}`}
                  x1={px}
                  y1={py}
                  x2={px}
                  y2={ppy}
                  stroke="#e0662a"
                  strokeWidth="1.3"
                  opacity="0.65"
                />
              ) : null;
            })}

            {/* OLS line */}
            <line x1={ox1} y1={oy1} x2={ox2} y2={oy2} stroke="#0e8a7d" strokeWidth="1.5" strokeDasharray="5 4" opacity="0.8" />
            {/* current line */}
            <line x1={lx1} y1={ly1} x2={lx2} y2={ly2} stroke="#2b46c8" strokeWidth="2.2" />

            {/* points */}
            {points.map((p, i) => {
              const [px, py] = toPx(p.x, p.y);
              return (
                <circle key={i} cx={px} cy={py} r="4" fill="#2b46c8" stroke="#fff" strokeWidth="1.3" />
              );
            })}
          </svg>
          <div className="mt-1.5 flex flex-wrap gap-x-4 text-[11px] text-foreground-faint">
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-4 bg-accent" /> {t.curLine}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-0.5 w-4 border-t border-dashed border-success" /> {t.olsLine}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-0.5 bg-viz-orange" /> {t.residual}
            </span>
            <span>{t.clickHint}</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg border border-border bg-surface-subtle/60 px-2.5 py-2">
              <div className="text-[10px] text-foreground-faint">{t.curMse}</div>
              <div className="mt-0.5 font-mono text-sm">{currentMse.toFixed(3)}</div>
            </div>
            <div className="rounded-lg border border-border bg-surface-subtle/60 px-2.5 py-2">
              <div className="text-[10px] text-foreground-faint">{t.olsMinMse}</div>
              <div className="mt-0.5 font-mono text-sm text-success">{ols.mse.toFixed(3)}</div>
            </div>
          </div>

          <SliderRow
            label={t.slope}
            value={slope}
            min={-1.5}
            max={3}
            step={0.01}
            display={slope.toFixed(2)}
            onChange={setSlope}
          />
          <SliderRow
            label={t.intercept}
            value={intercept}
            min={-4}
            max={8}
            step={0.05}
            display={intercept.toFixed(2)}
            onChange={setIntercept}
          />

          <div className="rounded-lg border border-border bg-surface-subtle/40 p-3">
            <div className="mb-2 text-xs font-semibold">{t.gdFit}</div>
            <div className="grid grid-cols-2 gap-3">
              <SliderRow
                label={t.lr}
                value={lr}
                min={0.001}
                max={0.05}
                step={0.001}
                display={lr.toFixed(3)}
                onChange={setLr}
              />
              <SliderRow
                label={t.steps}
                value={steps}
                min={10}
                max={1000}
                step={10}
                display={String(steps)}
                onChange={setSteps}
              />
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={gdToParams}
                className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent-hover"
              >
                <Crosshair size={13} /> {t.useGd(gd.slope.toFixed(2), gd.intercept.toFixed(2))}
              </button>
              <button
                type="button"
                onClick={snapToOLS}
                className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs text-foreground-muted hover:border-border-strong"
              >
                {t.jumpOls}
              </button>
            </div>
            <div className="mt-2 text-[11px] text-foreground-faint">
              {t.gdFinalMse(gd.mse.toFixed(3), steps)}
            </div>
          </div>

          <button
            type="button"
            onClick={regenerate}
            className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs text-foreground-muted hover:border-border-strong"
          >
            <RotateCcw size={13} /> {t.regen}
          </button>
        </div>
      </div>

      {/* MSE curve vs slope */}
      <div className="mt-5">
        <div className="mb-1.5 text-xs font-medium text-foreground-muted">
          {t.mseCurveHeading(intercept.toFixed(2))}
        </div>
        <svg viewBox="0 0 460 120" className="w-full rounded-lg border border-border bg-surface-subtle">
          <polyline points={mseCurve} fill="none" stroke="#2b46c8" strokeWidth="2" />
          <line x1="10" y1="110" x2="450" y2="110" stroke="#a1a1aa" strokeWidth="0.8" />
          <text x="450" y="119" fontSize="9" textAnchor="end" fill="#71717a">w</text>
          <text x="14" y="16" fontSize="9" fill="#71717a">MSE</text>
        </svg>
      </div>
    </div>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs">
        <span className="text-foreground-muted">{label}</span>
        <span className="font-mono text-foreground">{display}</span>
      </div>
      <input
        type="range"
        className="vml-slider"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
      />
    </div>
  );
}
