"use client";

import { useMemo, useState } from "react";
import { computeAttention, TOKEN_PRESETS } from "@/lib/ml/attention";
import type { Mat } from "@/lib/ml/linalg";
import { useLocale } from "@/lib/i18n/provider";

const T = {
  zh: {
    pickPreset: "选择预设句子",
    customLabel: "或输入自定义 token 序列（空格分隔，最多 10 个）",
    customPlaceholder: "例如: The quick brown fox jumps",
    dimLabel: "嵌入维度 d_model",
    headsLabel: "注意力头数",
    seedLabel: "随机种子（权重）",
    seedAria: "随机种子",
    headTabsLabel: "查看 Head：",
    rowClickHint: "点击矩阵某一行可聚焦该 token 的注意力分布",
    collapse: "收起",
    expandValues: "展开数值",
    scoresTitle: "Attention Scores（缩放后）",
    scoresSubtitle: "QKᵀ / √d_k —— softmax 之前的相似度",
    weightsTitle: "Attention Weights（Softmax 之后）",
    weightsSubtitle: "每一行和为 1：第 i 行 = token i 把注意力分给谁",
    focusTitle: (tok: string, head: number) =>
      `「${tok}」的注意力分布（Head ${head}）`,
    qMatrix: (head: number) => `Q 矩阵（Head ${head}）`,
    kMatrix: (head: number) => `K 矩阵（Head ${head}）`,
    vMatrix: (head: number) => `V 矩阵（Head ${head}）`,
    outputMatrix: (head: number) => `Output = Weights · V（Head ${head}）`,
    meanWeightsSubtitle: "所有 head 权重取平均",
    howToRead: "如何读这些矩阵",
    readScoresB: "Scores",
    readScores: "：一行内数值越大，表示该 Query 与该 Key 的点积越相似。",
    readWeightsB: "Weights",
    readWeights: "：对每一行做 Softmax，权重非负且行和为 1。",
    readOutputB: "Output",
    readOutput: "：每个 token 的新向量 = 按权重对所有 V 向量加权平均。",
    readHeads:
      "不同 Head 使用各自的 W_Q/W_K/W_V 投影（本演示中为确定性随机权重），因此注意力分布不同。",
    readSeed: "调整种子会重新生成投影矩阵——不同初始化下注意力模式会变化。",
  },
  en: {
    pickPreset: "Pick a preset sentence",
    customLabel: "Or type a custom token sequence (space-separated, max 10)",
    customPlaceholder: "e.g. The quick brown fox jumps",
    dimLabel: "Embedding dim d_model",
    headsLabel: "Attention heads",
    seedLabel: "Random seed (weights)",
    seedAria: "Random seed",
    headTabsLabel: "View head:",
    rowClickHint: "Click a matrix row to focus that token's attention distribution",
    collapse: "Collapse",
    expandValues: "Show values",
    scoresTitle: "Attention Scores (scaled)",
    scoresSubtitle: "QKᵀ / √d_k — similarity before softmax",
    weightsTitle: "Attention Weights (after Softmax)",
    weightsSubtitle: "Each row sums to 1: row i = where token i sends its attention",
    focusTitle: (tok: string, head: number) =>
      `Attention distribution of "${tok}" (Head ${head})`,
    qMatrix: (head: number) => `Q matrix (Head ${head})`,
    kMatrix: (head: number) => `K matrix (Head ${head})`,
    vMatrix: (head: number) => `V matrix (Head ${head})`,
    outputMatrix: (head: number) => `Output = Weights · V (Head ${head})`,
    meanWeightsSubtitle: "Weights averaged across all heads",
    howToRead: "How to read these matrices",
    readScoresB: "Scores",
    readScores: ": a larger value in a row means that Query and Key are more similar by dot product.",
    readWeightsB: "Weights",
    readWeights: ": Softmax is applied to each row — weights are non-negative and each row sums to 1.",
    readOutputB: "Output",
    readOutput: ": a token's new vector = the weighted average of all V vectors.",
    readHeads:
      "Each head uses its own W_Q/W_K/W_V projections (deterministic random weights in this demo), so attention patterns differ.",
    readSeed: "Changing the seed regenerates the projections — attention patterns shift under different initializations.",
  },
} as const;

const HEAT_STOPS = [
  [255, 255, 255],
  [219, 234, 254],
  [147, 197, 253],
  [59, 130, 246],
  [30, 58, 138],
];
const SCORE_STOPS = [
  [239, 246, 255],
  [255, 255, 255],
  [254, 215, 170],
  [249, 115, 22],
  [154, 52, 18],
];

function interpColor(stops: number[][], t: number): string {
  const clamped = Math.max(0, Math.min(1, t));
  const pos = clamped * (stops.length - 1);
  const i = Math.floor(pos);
  const f = pos - i;
  const a = stops[i];
  const b = stops[Math.min(i + 1, stops.length - 1)];
  const c = a.map((v, k) => Math.round(v + (b[k] - v) * f));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function MatrixHeatmap({
  title,
  subtitle,
  labels,
  data,
  mode,
  selectedRow,
  onRowClick,
}: {
  title: string;
  subtitle?: string;
  labels: string[];
  data: Mat;
  mode: "weight" | "score";
  selectedRow?: number | null;
  onRowClick?: (row: number) => void;
}) {
  const n = data.length;
  const cell = Math.max(26, Math.min(46, 260 / Math.max(n, 1)));
  const labelW = 58;
  const labelH = 34;
  const width = labelW + n * cell + 8;
  const height = labelH + n * cell + 8;

  let min = Infinity;
  let max = -Infinity;
  for (const row of data) {
    for (const v of row) {
      if (Number.isFinite(v)) {
        min = Math.min(min, v);
        max = Math.max(max, v);
      }
    }
  }
  if (!Number.isFinite(min)) { min = 0; max = 1; }
  const span = Math.max(max - min, 1e-6);

  return (
    <div className="rounded-lg border border-border bg-surface p-3">
      <div className="mb-2">
        <div className="text-xs font-semibold">{title}</div>
        {subtitle && <div className="text-[10px] text-foreground-faint">{subtitle}</div>}
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        style={{ maxWidth: 420 }}
      >
        {labels.map((tok, j) => (
          <text
            key={`col-${j}`}
            x={labelW + j * cell + cell / 2}
            y={labelH - 8}
            fontSize="9.5"
            textAnchor="end"
            transform={`rotate(-40 ${labelW + j * cell + cell / 2} ${labelH - 8})`}
            fill="#52525b"
          >
            {tok.slice(0, 10)}
          </text>
        ))}
        {labels.map((tok, i) => (
          <text
            key={`row-${i}`}
            x={labelW - 6}
            y={labelH + i * cell + cell / 2 + 3}
            fontSize="9.5"
            textAnchor="end"
            fill="#52525b"
          >
            {tok.slice(0, 10)}
          </text>
        ))}
        {data.map((row, i) =>
          row.map((v, j) => {
            let t: number;
            let text: string;
            if (mode === "weight") {
              t = v;
              text = v.toFixed(2);
            } else {
              t = (v - min) / span;
              text = v.toFixed(1);
            }
            const highlight = selectedRow === i;
            return (
              <g
                key={`${i}-${j}`}
                onClick={() => onRowClick?.(i)}
                style={{ cursor: onRowClick ? "pointer" : "default" }}
              >
                <rect
                  x={labelW + j * cell}
                  y={labelH + i * cell}
                  width={cell - 1}
                  height={cell - 1}
                  fill={
                    mode === "weight"
                      ? interpColor(HEAT_STOPS, t)
                      : interpColor(SCORE_STOPS, t)
                  }
                  stroke={highlight ? "#111827" : "#e4e4e7"}
                  strokeWidth={highlight ? 1.6 : 0.5}
                />
                {(mode === "score" || v >= 0.05) && (
                  <text
                    x={labelW + j * cell + cell / 2}
                    y={labelH + i * cell + cell / 2 + 3}
                    fontSize={cell < 34 ? 7.5 : 8.5}
                    textAnchor="middle"
                    fill={
                      (mode === "weight" && t > 0.55) ||
                      (mode === "score" && t > 0.62)
                        ? "#ffffff"
                        : "#18181b"
                    }
                    pointerEvents="none"
                  >
                    {text}
                  </text>
                )}
              </g>
            );
          })
        )}
      </svg>
    </div>
  );
}

function MatrixTable({
  title,
  subtitle,
  data,
  labels,
}: {
  title: string;
  subtitle?: string;
  data: Mat;
  labels: string[];
}) {
  const { locale } = useLocale();
  const t = T[locale];
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-lg border border-border bg-surface p-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between text-left"
      >
        <div>
          <div className="text-xs font-semibold">{title}</div>
          {subtitle && <div className="text-[10px] text-foreground-faint">{subtitle}</div>}
        </div>
        <span className="text-[11px] text-accent">{open ? t.collapse : t.expandValues}</span>
      </button>
      {open && (
        <div className="thin-scroll mt-2 overflow-x-auto">
          <table className="min-w-full border-collapse font-mono text-[10px]">
            <thead>
              <tr>
                <th className="border border-border bg-surface-subtle p-1" />
                {labels.map((l, i) => (
                  <th key={i} className="border border-border bg-surface-subtle p-1 text-foreground-muted">
                    {l}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i}>
                  <td className="border border-border bg-surface-subtle p-1 text-foreground-muted">
                    {labels[i]}
                  </td>
                  {row.map((v, j) => (
                    <td key={j} className="border border-border p-1 text-right">
                      {v.toFixed(3)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export function AttentionVisualizer() {
  const { locale } = useLocale();
  const t = T[locale];
  const [presetIdx, setPresetIdx] = useState(0);
  const [custom, setCustom] = useState("");
  const [dim, setDim] = useState(8);
  const [heads, setHeads] = useState(2);
  const [headIdx, setHeadIdx] = useState(0);
  const [seed, setSeed] = useState(42);
  const [selectedRow, setSelectedRow] = useState<number | null>(null);

  const tokens = useMemo(() => {
    const c = custom.trim();
    if (c) {
      return c
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 10);
    }
    return TOKEN_PRESETS[presetIdx].tokens;
  }, [custom, presetIdx]);

  const result = useMemo(() => computeAttention(tokens, dim, heads, seed), [tokens, dim, heads, seed]);
  const activeHead = result.headsData[Math.min(headIdx, result.headsData.length - 1)];
  const head = activeHead;

  const rowFocus = selectedRow !== null && selectedRow < tokens.length ? selectedRow : null;
  const focusWeights = rowFocus !== null ? head.weights[rowFocus] : null;

  return (
    <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      {/* Token input */}
      <div className="mb-4 grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <div className="mb-1.5 text-xs font-medium text-foreground-muted">{t.pickPreset}</div>
          <div className="flex flex-wrap gap-1.5">
            {TOKEN_PRESETS.map((p, i) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setPresetIdx(i);
                  setCustom("");
                  setSelectedRow(null);
                }}
                className={`rounded-md border px-2.5 py-1 text-xs transition-colors ${
                  presetIdx === i && !custom.trim()
                    ? "border-accent bg-accent-soft font-medium text-accent"
                    : "border-border bg-surface text-foreground-muted hover:border-border-strong"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-1.5 text-xs font-medium text-foreground-muted">
            {t.customLabel}
          </div>
          <input
            type="text"
            value={custom}
            onChange={(e) => {
              setCustom(e.target.value);
              setSelectedRow(null);
            }}
            placeholder={t.customPlaceholder}
            className="w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs outline-none focus:border-accent/60"
          />
        </div>
      </div>

      {/* Params */}
      <div className="mb-5 flex flex-wrap items-end gap-x-6 gap-y-3">
        <div>
          <div className="mb-1 text-xs font-medium text-foreground-muted">{t.dimLabel}</div>
          <div className="flex gap-1.5">
            {[4, 8, 16].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDim(d)}
                className={`rounded-md border px-2.5 py-1 text-xs ${
                  dim === d
                    ? "border-accent bg-accent-soft font-medium text-accent"
                    : "border-border text-foreground-muted hover:border-border-strong"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-1 text-xs font-medium text-foreground-muted">{t.headsLabel}</div>
          <div className="flex gap-1.5">
            {[1, 2, 4].map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => {
                  setHeads(h);
                  setHeadIdx((idx) => Math.min(idx, h - 1));
                }}
                className={`rounded-md border px-2.5 py-1 text-xs ${
                  heads === h
                    ? "border-accent bg-accent-soft font-medium text-accent"
                    : "border-border text-foreground-muted hover:border-border-strong"
                }`}
              >
                {h}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-1 text-xs font-medium text-foreground-muted">{t.seedLabel}</div>
          <div className="flex items-center gap-2">
            <input
              type="range"
              className="vml-slider w-28"
              min={1}
              max={60}
              step={1}
              value={seed}
              onChange={(e) => setSeed(Number(e.target.value))}
              aria-label={t.seedAria}
            />
            <span className="font-mono text-xs">{seed}</span>
          </div>
        </div>
      </div>

      {/* Pipeline hint */}
      <div className="mb-4 overflow-x-auto rounded-lg border border-border bg-surface-subtle px-3 py-2 font-mono text-[11px] text-foreground-muted">
        X ({tokens.length}×{dim}) → Q,K,V → Scores = QKᵀ/√d ({tokens.length}×{tokens.length}) → Softmax → Weights → Output = W·V
      </div>

      {/* Head tabs */}
      <div className="mb-3 flex items-center gap-2">
        <span className="text-xs font-medium text-foreground-muted">{t.headTabsLabel}</span>
        {result.headsData.map((h) => (
          <button
            key={h.head}
            type="button"
            onClick={() => setHeadIdx(h.head)}
            className={`rounded-md border px-2.5 py-1 text-xs ${
              headIdx === h.head
                ? "border-viz-orange bg-[#fdf3e8] font-medium text-viz-orange"
                : "border-border text-foreground-muted hover:border-border-strong"
            }`}
          >
            Head {h.head + 1}
          </button>
        ))}
        <span className="ml-auto text-[11px] text-foreground-faint">
          {t.rowClickHint}
        </span>
      </div>

      {/* Matrices */}
      <div className="grid gap-4 lg:grid-cols-2">
        <MatrixHeatmap
          title={t.scoresTitle}
          subtitle={t.scoresSubtitle}
          labels={tokens}
          data={head.scores}
          mode="score"
          selectedRow={rowFocus}
          onRowClick={(r) => setSelectedRow(rowFocus === r ? null : r)}
        />
        <MatrixHeatmap
          title={t.weightsTitle}
          subtitle={t.weightsSubtitle}
          labels={tokens}
          data={head.weights}
          mode="weight"
          selectedRow={rowFocus}
          onRowClick={(r) => setSelectedRow(rowFocus === r ? null : r)}
        />
      </div>

      {/* Focus bar chart */}
      {focusWeights && rowFocus !== null && (
        <div className="mt-4 rounded-lg border border-accent/30 bg-accent-soft/40 p-3">
          <div className="mb-2 text-xs font-semibold">
            {t.focusTitle(tokens[rowFocus], headIdx + 1)}
          </div>
          <div className="space-y-1.5">
            {tokens.map((tok, j) => (
              <div key={j} className="flex items-center gap-2 text-[11px]">
                <span className="w-20 truncate text-right text-foreground-muted">{tok}</span>
                <div className="h-3 flex-1 rounded-sm bg-white/70">
                  <div
                    className="h-full rounded-sm bg-viz-orange"
                    style={{ width: `${(focusWeights[j] * 100).toFixed(1)}%` }}
                  />
                </div>
                <span className="w-10 font-mono text-foreground">
                  {(focusWeights[j] * 100).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Q K V + outputs */}
      <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <MatrixTable
          title={t.qMatrix(headIdx + 1)}
          subtitle={`${tokens.length} × ${dim}`}
          data={head.Q}
          labels={tokens}
        />
        <MatrixTable
          title={t.kMatrix(headIdx + 1)}
          subtitle={`${tokens.length} × ${dim}`}
          data={head.K}
          labels={tokens}
        />
        <MatrixTable
          title={t.vMatrix(headIdx + 1)}
          subtitle={`${tokens.length} × ${dim}`}
          data={head.V}
          labels={tokens}
        />
        <MatrixTable
          title={t.outputMatrix(headIdx + 1)}
          subtitle={`${tokens.length} × ${dim}`}
          data={head.output}
          labels={tokens}
        />
        <MatrixHeatmap
          title="Multi-head Mean Weights"
          subtitle={t.meanWeightsSubtitle}
          labels={tokens}
          data={result.meanWeights}
          mode="weight"
          selectedRow={rowFocus}
        />
        <div className="rounded-lg border border-border bg-surface p-3 text-xs leading-relaxed text-foreground-muted">
          <div className="mb-1.5 text-xs font-semibold text-foreground">{t.howToRead}</div>
          <ul className="space-y-1.5 text-[11px]">
            <li>• <b>{t.readScoresB}</b>{t.readScores}</li>
            <li>• <b>{t.readWeightsB}</b>{t.readWeights}</li>
            <li>• <b>{t.readOutputB}</b>{t.readOutput}</li>
            <li>• {t.readHeads}</li>
            <li>• {t.readSeed}</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
