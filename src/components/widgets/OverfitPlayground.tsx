"use client";

import { useMemo, useState } from "react";
import { fitPolynomial, generateOverfitData, mse } from "@/lib/ml/overfit";
import { useLocale } from "@/lib/i18n/provider";

const W = 430;
const H = 300;
const L = 40, R = 12, PAD_TOP = 14, B = 30;
const plotW = W - L - R;
const plotH = H - PAD_TOP - B;
const X_MIN = -1.05, X_MAX = 1.05, Y_MIN = -1.7, Y_MAX = 1.7;
const toPx = (x: number, y: number): [number, number] => [
  L + ((x - X_MIN) / (X_MAX - X_MIN)) * plotW,
  PAD_TOP + (1 - (y - Y_MIN) / (Y_MAX - Y_MIN)) * plotH,
];

const T = {
  zh: {
    fitCaption: (degree: number) =>
      `虚线 = 真实规律 f(x) · 实线 = ${degree} 次多项式拟合 · 橙点 = 训练样本（含噪声）`,
    fitAria: "多项式拟合",
    underfit: "欠拟合（太简单）",
    justRight: "合适",
    overfit: "过拟合（记住噪声）",
    degreeLabel: "多项式阶数（模型容量）",
    degreeAria: "多项式阶数",
    nLabel: "训练样本数 n",
    nAria: "样本数量",
    noiseLabel: "标签噪声 σ",
    noiseAria: "噪声水平",
    newNoise: "换一批噪声",
    trainErr: "训练误差",
    testErr: "验证误差",
    gap: "泛化间隙",
    riskCaption: "误差 — 模型容量曲线（U 形风险）",
    riskAria: "U形误差曲线",
    degreeAxis: "阶数 →",
    errAxis: "误差",
    trainLegend: "— 训练误差",
    testLegend: "— 验证误差",
    observeLabel: "观察什么：",
    observe1:
      "阶数很低时两条误差都高且贴近（欠拟合，高偏差）； 阶数升高训练误差一路下降，验证误差却先降后升——右侧那条缝就是",
    observeHl: "泛化间隙",
    observe2:
      "。 再把样本数 n 拉大：过拟合区会明显收窄，验证曲线的谷底变低——「更多数据」是对抗高方差最有效的正则化。",
  },
  en: {
    fitCaption: (degree: number) =>
      `Dashed = true law f(x) · solid = degree-${degree} polynomial fit · orange dots = training samples (noisy)`,
    fitAria: "Polynomial fit",
    underfit: "Underfit (too simple)",
    justRight: "Just right",
    overfit: "Overfit (memorized noise)",
    degreeLabel: "Polynomial degree (model capacity)",
    degreeAria: "Polynomial degree",
    nLabel: "Training samples n",
    nAria: "Sample count",
    noiseLabel: "Label noise σ",
    noiseAria: "Noise level",
    newNoise: "New noise",
    trainErr: "Train error",
    testErr: "Validation error",
    gap: "Generalization gap",
    riskCaption: "Error — model capacity curve (U-shaped risk)",
    riskAria: "U-shaped error curve",
    degreeAxis: "degree →",
    errAxis: "error",
    trainLegend: "— Train error",
    testLegend: "— Validation error",
    observeLabel: "What to look for: ",
    observe1:
      "At very low degree both errors stay high and close together (underfitting, high bias); as degree rises the train error falls monotonically while the validation error falls then climbs — the widening seam on the right is the",
    observeHl: "generalization gap",
    observe2:
      ". Now push the sample count n up: the overfitting region narrows visibly and the valley of the validation curve drops lower — \"more data\" is the most effective regularizer against high variance.",
  },
} as const;

export function OverfitPlayground() {
  const { locale } = useLocale();
  const t = T[locale];
  const [degree, setDegree] = useState(3);
  const [n, setN] = useState(12);
  const [noise, setNoise] = useState(0.4);
  const [seed, setSeed] = useState(7);

  const ds = useMemo(() => generateOverfitData(n, seed, noise), [n, seed, noise]);
  const fit = useMemo(
    () => fitPolynomial(ds.trainX, ds.trainY, degree),
    [ds, degree]
  );
  const trueF = useMemo(() => (x: number) => 0.8 * Math.sin(1.8 * x) + 0.4 * x, []);

  const trainMse = useMemo(() => mse(fit, ds.trainX, ds.trainY), [fit, ds]);
  const testMse = useMemo(() => mse(fit, ds.testX, ds.testY), [fit, ds]);

  // curve sweep across degrees for U-shaped curve
  const curve = useMemo(() => {
    const out: { d: number; train: number; test: number }[] = [];
    for (let d = 0; d <= 12; d++) {
      const f = fitPolynomial(ds.trainX, ds.trainY, d);
      out.push({ d, train: mse(f, ds.trainX, ds.trainY), test: mse(f, ds.testX, ds.testY) });
    }
    return out;
  }, [ds]);
  const maxErr = Math.max(0.05, ...curve.map((c) => Math.max(c.train, c.test)));

  const fitCurve = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 160; i++) {
      const x = X_MIN + ((X_MAX - X_MIN) * i) / 160;
      const y = Math.max(Y_MIN, Math.min(Y_MAX, fit(x)));
      pts.push(toPx(x, y).join(","));
    }
    return pts.join(" ");
  }, [fit]);

  const trueCurve = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 160; i++) {
      const x = X_MIN + ((X_MAX - X_MIN) * i) / 160;
      pts.push(toPx(x, trueF(x)).join(","));
    }
    return pts.join(" ");
  }, [trueF]);

  const regLabel = degree <= 1 ? t.underfit : degree <= 5 ? t.justRight : t.overfit;
  const regColor = degree <= 1 ? "#2b46c8" : degree <= 5 ? "#1a7f4e" : "#cf3a6b";

  return (
    <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
        {/* fit panel */}
        <div>
          <div className="mb-1.5 text-xs font-semibold">
            {t.fitCaption(degree)}
          </div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg border border-border bg-white" role="img" aria-label={t.fitAria}>
            {[0, 1, 2].map((g) => {
              const y = Y_MIN + ((Y_MAX - Y_MIN) * g) / 2;
              const [, py] = toPx(0, y);
              return (
                <g key={g}>
                  <line x1={L} y1={py} x2={W - R} y2={py} stroke="#f0f0ee" strokeWidth="1" />
                  <text x={L - 5} y={py + 3} fontSize="8" textAnchor="end" fill="#a1a1aa">{y.toFixed(1)}</text>
                </g>
              );
            })}
            <line x1={L} y1={PAD_TOP} x2={L} y2={PAD_TOP + plotH} stroke="#d4d4d8" strokeWidth="1" />
            <line x1={L} y1={PAD_TOP + plotH} x2={W - R} y2={PAD_TOP + plotH} stroke="#d4d4d8" strokeWidth="1" />

            <polyline points={trueCurve} fill="none" stroke="#9ca3af" strokeWidth="1.6" strokeDasharray="5 4" />
            <polyline points={fitCurve} fill="none" stroke={regColor} strokeWidth="2.4" strokeLinejoin="round" />

            {ds.trainX.map((x, i) => {
              const [px, py] = toPx(x, Math.max(Y_MIN, Math.min(Y_MAX, ds.trainY[i])));
              return <circle key={i} cx={px} cy={py} r="4" fill="#e0662a" stroke="#fff" strokeWidth="1.2" />;
            })}
            <text x={W - R} y={H - 8} fontSize="9" textAnchor="end" fill="#71717a">x</text>
          </svg>
          <div
            className="mt-2 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold text-white"
            style={{ background: regColor }}
          >
            {regLabel}
          </div>
        </div>

        {/* controls + U curve */}
        <div className="space-y-4">
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-foreground-muted">{t.degreeLabel}</span>
              <span className="font-mono">{degree}</span>
            </div>
            <input type="range" className="vml-slider" min={0} max={12} step={1} value={degree}
              onChange={(e) => setDegree(Number(e.target.value))} aria-label={t.degreeAria} />
          </div>
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-foreground-muted">{t.nLabel}</span>
              <span className="font-mono">{n}</span>
            </div>
            <input type="range" className="vml-slider" min={4} max={60} step={1} value={n}
              onChange={(e) => setN(Number(e.target.value))} aria-label={t.nAria} />
          </div>
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-foreground-muted">{t.noiseLabel}</span>
              <span className="font-mono">{noise.toFixed(2)}</span>
            </div>
            <input type="range" className="vml-slider" min={0.05} max={0.9} step={0.05} value={noise}
              onChange={(e) => setNoise(Number(e.target.value))} aria-label={t.noiseAria} />
          </div>
          <button
            type="button"
            onClick={() => setSeed((s) => s + 1)}
            className="rounded-md border border-border px-3 py-1.5 text-xs text-foreground-muted hover:border-border-strong"
          >
            {t.newNoise}
          </button>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg border border-border bg-surface-subtle/60 px-1 py-1.5">
              <div className="text-[9px] text-foreground-faint">{t.trainErr}</div>
              <div className="font-mono text-sm">{trainMse.toFixed(3)}</div>
            </div>
            <div className="rounded-lg border border-border bg-surface-subtle/60 px-1 py-1.5">
              <div className="text-[9px] text-foreground-faint">{t.testErr}</div>
              <div className="font-mono text-sm">{testMse.toFixed(3)}</div>
            </div>
            <div className="rounded-lg border border-border bg-surface-subtle/60 px-1 py-1.5">
              <div className="text-[9px] text-foreground-faint">{t.gap}</div>
              <div className="font-mono text-sm text-danger">{(testMse - trainMse).toFixed(3)}</div>
            </div>
          </div>

          {/* U-shaped risk curve */}
          <div className="rounded-lg border border-border bg-surface p-3">
            <div className="mb-1.5 text-xs font-semibold">{t.riskCaption}</div>
            <svg viewBox="0 0 320 150" className="w-full" role="img" aria-label={t.riskAria}>
              <line x1="24" y1="128" x2="312" y2="128" stroke="#a1a1aa" strokeWidth="0.8" />
              <line x1="24" y1="8" x2="24" y2="128" stroke="#a1a1aa" strokeWidth="0.8" />
              <text x="312" y="142" fontSize="8.5" textAnchor="end" fill="#71717a">{t.degreeAxis}</text>
              <text x="6" y="14" fontSize="8.5" fill="#71717a">{t.errAxis}</text>
              {(() => {
                const xFor = (d: number) => 24 + (d / 12) * 288;
                const yFor = (v: number) => 128 - (v / maxErr) * 115;
                const train = curve.map((c) => `${xFor(c.d).toFixed(1)},${yFor(c.train).toFixed(1)}`).join(" ");
                const test = curve.map((c) => `${xFor(c.d).toFixed(1)},${yFor(c.test).toFixed(1)}`).join(" ");
                return (
                  <>
                    <polyline points={train} fill="none" stroke="#2b46c8" strokeWidth="2" />
                    <polyline points={test} fill="none" stroke="#cf3a6b" strokeWidth="2" />
                    <line x1={xFor(degree)} y1="8" x2={xFor(degree)} y2="128" stroke="#0f172a" strokeWidth="1" strokeDasharray="3 3" />
                    <circle cx={xFor(degree)} cy={yFor(trainMse)} r="3.5" fill="#2b46c8" stroke="#fff" strokeWidth="1.2" />
                    <circle cx={xFor(degree)} cy={yFor(testMse)} r="3.5" fill="#cf3a6b" stroke="#fff" strokeWidth="1.2" />
                  </>
                );
              })()}
              <text x="120" y="24" fontSize="9" fill="#2b46c8">{t.trainLegend}</text>
              <text x="200" y="24" fontSize="9" fill="#cf3a6b">{t.testLegend}</text>
            </svg>
          </div>

          <div className="rounded-lg border border-border bg-surface-subtle/40 px-3 py-2 text-[11px] leading-relaxed text-foreground-muted">
            <b className="text-foreground">{t.observeLabel}</b>
            {t.observe1}
            <span className="text-danger">{t.observeHl}</span>
            {t.observe2}
          </div>
        </div>
      </div>
    </div>
  );
}
