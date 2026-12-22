"use client";

import { useMemo, useState } from "react";
import { mulberry32, gaussian } from "@/lib/ml/linalg";
import { pca2d, projectPC1, reconstruct1D } from "@/lib/ml/pca";
import { useLocale } from "@/lib/i18n/provider";

const T = {
  zh: {
    heading2d: "原始数据（2D）：箭头 = 协方差矩阵特征向量（主方向），长度 ∝ √特征值",
    aria2d: "PCA 主方向",
    headingProj: "投影到 PC1：保留一维坐标 t = (x−μ)·u₁（橙色为重建位置，虚线为损失掉的垂直误差）",
    ariaStrip: "一维投影分布",
    stripLabel: "第一主成分得分（1D 数据）",
    angle: "数据旋转角",
    angleAria: "数据旋转角",
    stretch: "主方向拉伸（信号强度）",
    stretchAria: "拉伸强度",
    showProj: "显示投影线与重建点",
    reshuffle: "换一批数据",
    variance: "方差解释比",
    noteBold: "观察什么：",
    note1: "拖动旋转角，数据形状不变，但 PCA 找到的 PC1",
    note2: "始终跟着数据的最大方差方向走",
    note3: "——主方向不依赖坐标轴。拉伸调大时 λ₁ 增大、PC1 解释比逼近 100%， 意味着一个维度就几乎装下了全部信息：这就是降维的理论依据（保留方差最大化 ⟺ 重建误差最小化）。",
  },
  en: {
    heading2d: "Raw data (2D): arrows = eigenvectors of the covariance matrix (principal directions), length ∝ √eigenvalue",
    aria2d: "PCA principal directions",
    headingProj: "Projected onto PC1: keep the 1-D coordinate t = (x−μ)·u₁ (orange = reconstructed position, dashed gap = vertical error lost)",
    ariaStrip: "1-D projection distribution",
    stripLabel: "First principal component scores (1-D data)",
    angle: "Data rotation",
    angleAria: "Data rotation angle",
    stretch: "Stretch along principal direction (signal strength)",
    stretchAria: "Stretch strength",
    showProj: "Show projection lines and reconstructions",
    reshuffle: "New data",
    variance: "Explained variance",
    noteBold: "What to look for: ",
    note1: "Rotate the data: its shape is unchanged, yet the PC1 found by PCA",
    note2: "always follows the direction of maximum variance",
    note3: " — principal directions do not depend on the coordinate axes. As stretch grows, λ₁ increases and PC1's explained ratio approaches 100%, meaning one dimension carries almost all the information: this is the theoretical basis of dimensionality reduction (maximise retained variance ⟺ minimise reconstruction error).",
  },
} as const;

const W = 400;
const H = 320;
const DOMAIN = 3.4;

function genBlob(seed: number, angleDeg: number, stretch: number): { x: number; y: number }[] {
  const rand = mulberry32(seed);
  const a = (angleDeg * Math.PI) / 180;
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i < 110; i++) {
    const u = gaussian(rand, 0, stretch);
    const v = gaussian(rand, 0, 0.55);
    pts.push({
      x: u * Math.cos(a) - v * Math.sin(a) + gaussian(rand, 0, 0.05),
      y: u * Math.sin(a) + v * Math.cos(a) + gaussian(rand, 0, 0.05),
    });
  }
  return pts;
}

const toPx = (x: number, y: number): [number, number] => [
  W / 2 + (x / DOMAIN) * (W / 2 - 24),
  H / 2 - (y / DOMAIN) * (H / 2 - 20),
];

export function PCAProjector() {
  const { locale } = useLocale();
  const t = T[locale];
  const [seed, setSeed] = useState(9);
  const [angle, setAngle] = useState(35);
  const [stretch, setStretch] = useState(1.9);
  const [showProjections, setShowProjections] = useState(true);

  const data = useMemo(() => genBlob(seed, angle, stretch), [seed, angle, stretch]);
  const pca = useMemo(() => pca2d(data), [data]);
  const proj = useMemo(() => projectPC1(data, pca), [data, pca]);
  const recon = useMemo(() => reconstruct1D(proj, pca), [proj, pca]);

  const [mx, my] = toPx(pca.mean[0], pca.mean[1]);
  const arrow = (v: [number, number], scale: number, color: string, label: string) => {
    const [ax, ay] = toPx(pca.mean[0] + v[0] * scale, pca.mean[1] + v[1] * scale);
    return (
      <g>
        <line x1={mx} y1={my} x2={ax} y2={ay} stroke={color} strokeWidth="2.4" />
        <circle cx={ax} cy={ay} r="4" fill={color} />
        <text x={ax + 6} y={ay - 6} fontSize="11" fontWeight="700" fill={color}>
          {label}
        </text>
      </g>
    );
  };

  // 1D strip
  const S_W = 400;
  const S_H = 90;
  const maxAbs = Math.max(1e-6, ...proj.map((p) => Math.abs(p)));
  const stripX = (t: number) => 20 + ((t + maxAbs) / (2 * maxAbs)) * (S_W - 40);

  return (
    <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)]">
        <div>
          <div className="mb-1.5 text-xs font-semibold">{t.heading2d}</div>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg border border-border bg-white" role="img" aria-label={t.aria2d}>
            {/* principal line extended */}
            <line
              x1={toPx(pca.mean[0] - pca.vectors[0][0] * 5, pca.mean[1] - pca.vectors[0][1] * 5)[0]}
              y1={toPx(pca.mean[0] - pca.vectors[0][0] * 5, pca.mean[1] - pca.vectors[0][1] * 5)[1]}
              x2={toPx(pca.mean[0] + pca.vectors[0][1] * 0 + pca.vectors[0][0] * 5, pca.mean[1] + pca.vectors[0][1] * 0 + pca.vectors[0][1] * 5)[1]}
              stroke="#2b46c8"
              strokeWidth="1"
              strokeDasharray="4 4"
              opacity="0.5"
            />
            {showProjections &&
              data.map((p, i) => (
                <line
                  key={`pj-${i}`}
                  x1={toPx(p.x, p.y)[0]}
                  y1={toPx(p.x, p.y)[1]}
                  x2={toPx(recon[i].x, recon[i].y)[0]}
                  y2={toPx(recon[i].x, recon[i].y)[1]}
                  stroke="#e0662a"
                  strokeWidth="0.7"
                  opacity="0.35"
                />
              ))}
            {data.map((p, i) => {
              const [px, py] = toPx(p.x, p.y);
              return <circle key={i} cx={px} cy={py} r="2.6" fill="#2b46c8" opacity="0.55" />;
            })}
            {showProjections &&
              recon.map((p, i) => {
                const [px, py] = toPx(p.x, p.y);
                return <circle key={`r-${i}`} cx={px} cy={py} r="2.4" fill="#e0662a" opacity="0.8" />;
              })}
            {arrow(pca.vectors[0], Math.sqrt(pca.eigenvalues[0]), "#2b46c8", "PC1")}
            {arrow(pca.vectors[1], Math.sqrt(Math.max(pca.eigenvalues[1], 0)), "#cf3a6b", "PC2")}
          </svg>

          <div className="mt-4">
            <div className="mb-1.5 text-xs font-semibold">{t.headingProj}</div>
            <svg viewBox={`0 0 ${S_W} ${S_H}`} className="w-full rounded-lg border border-border bg-white" role="img" aria-label={t.ariaStrip}>
              <line x1="14" y1={S_H - 34} x2={S_W - 14} y2={S_H - 34} stroke="#a1a1aa" strokeWidth="1" />
              {proj.map((t, i) => (
                <line
                  key={i}
                  x1={stripX(t)}
                  y1={S_H - 46}
                  x2={stripX(t)}
                  y2={S_H - 22}
                  stroke="#2b46c8"
                  strokeWidth="1.2"
                  opacity="0.5"
                />
              ))}
              {/* reconstructed cloud on axis */}
              {proj.map((t, i) => (
                <circle key={`c-${i}`} cx={stripX(t)} cy={S_H - 34} r="2.2" fill="#e0662a" opacity="0.75" />
              ))}
              <text x={S_W / 2} y={S_H - 4} fontSize="9" textAnchor="middle" fill="#71717a">
                {t.stripLabel}
              </text>
            </svg>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-foreground-muted">{t.angle}</span>
              <span className="font-mono">{angle}°</span>
            </div>
            <input
              type="range"
              className="vml-slider"
              min={-80}
              max={80}
              step={1}
              value={angle}
              onChange={(e) => setAngle(Number(e.target.value))}
              aria-label={t.angleAria}
            />
          </div>
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-foreground-muted">{t.stretch}</span>
              <span className="font-mono">{stretch.toFixed(1)}</span>
            </div>
            <input
              type="range"
              className="vml-slider"
              min={0.6}
              max={3}
              step={0.1}
              value={stretch}
              onChange={(e) => setStretch(Number(e.target.value))}
              aria-label={t.stretchAria}
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-foreground-muted">
            <input
              type="checkbox"
              checked={showProjections}
              onChange={(e) => setShowProjections(e.target.checked)}
              className="accent-[var(--accent)]"
            />
            {t.showProj}
          </label>
          <button
            type="button"
            onClick={() => setSeed((s) => s + 1)}
            className="rounded-md border border-border px-3 py-1.5 text-xs text-foreground-muted hover:border-border-strong"
          >
            {t.reshuffle}
          </button>

          {/* explained variance */}
          <div className="rounded-lg border border-border bg-surface p-3">
            <div className="mb-2 text-xs font-semibold">{t.variance}</div>
            {[0, 1].map((i) => (
              <div key={i} className="mb-2 flex items-center gap-2 text-[11px]">
                <span className="w-8" style={{ color: i === 0 ? "#2b46c8" : "#cf3a6b" }}>
                  PC{i + 1}
                </span>
                <div className="h-3.5 flex-1 overflow-hidden rounded bg-surface-subtle">
                  <div
                    className="h-full rounded"
                    style={{
                      width: `${(pca.explained[i] * 100).toFixed(1)}%`,
                      background: i === 0 ? "#2b46c8" : "#cf3a6b",
                    }}
                  />
                </div>
                <span className="w-12 text-right font-mono">
                  {(pca.explained[i] * 100).toFixed(1)}%
                </span>
              </div>
            ))}
            <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[10px] text-foreground-muted">
              <span>λ₁ = {pca.eigenvalues[0].toFixed(3)}</span>
              <span>λ₂ = {pca.eigenvalues[1].toFixed(3)}</span>
              <span>u₁ = ({pca.vectors[0][0].toFixed(2)}, {pca.vectors[0][1].toFixed(2)})</span>
              <span>u₂ = ({pca.vectors[1][0].toFixed(2)}, {pca.vectors[1][1].toFixed(2)})</span>
            </div>
          </div>

          <div className="rounded-lg border border-border bg-surface-subtle/40 px-3 py-2 text-[11px] leading-relaxed text-foreground-muted">
            <b className="text-foreground">{t.noteBold}</b>
            {t.note1}
            <b>{t.note2}</b>
            {t.note3}
          </div>
        </div>
      </div>
    </div>
  );
}
