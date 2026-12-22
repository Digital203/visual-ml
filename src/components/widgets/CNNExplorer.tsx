"use client";

import { useMemo, useState } from "react";
import { useLocale } from "@/lib/i18n/provider";

const T = {
  zh: {
    patternLabel: "输入图案（6×6）",
    kernelLabel: "卷积核（3×3）",
    patternNames: {
      edgeV: "竖直边缘",
      edgeH: "水平边缘",
      corner: "角点",
      diagonal: "对角边缘",
      dot: "亮点",
      checker: "棋盘格",
    },
    kernelNames: {
      sobelV: "竖直边缘 (Sobel)",
      sobelH: "水平边缘 (Sobel)",
      diag: "对角边缘",
      laplace: "拉普拉斯（边缘）",
      blur: "均值模糊",
    },
    editKernel: "编辑卷积核权重",
    padding: "填充 Padding",
    stride: "步幅 Stride",
    showPool: "显示 2×2 最大池化结果",
    inputTitle: (h: number, w: number) => `输入 ${h}×${w}`,
    whiteBlack: "白=0, 黑=1",
    featureTitle: (h: number, w: number) => `特征图 ${h}×${w}`,
    negResponse: "负响应",
    posResponse: "正响应",
    poolTitle: (h: number, w: number) => `最大池化（2×2, stride 2）→ ${h}×${w}`,
    poolNote: "池化没有可训练参数：每个 2×2 窗口取最大值，突出最强响应并降低分辨率。",
  },
  en: {
    patternLabel: "Input pattern (6×6)",
    kernelLabel: "Kernel (3×3)",
    patternNames: {
      edgeV: "Vertical edge",
      edgeH: "Horizontal edge",
      corner: "Corner",
      diagonal: "Diagonal edge",
      dot: "Bright dot",
      checker: "Checkerboard",
    },
    kernelNames: {
      sobelV: "Vertical edge (Sobel)",
      sobelH: "Horizontal edge (Sobel)",
      diag: "Diagonal edge",
      laplace: "Laplacian (edges)",
      blur: "Mean blur",
    },
    editKernel: "Edit kernel weights",
    padding: "Padding",
    stride: "Stride",
    showPool: "Show 2×2 max pooling result",
    inputTitle: (h: number, w: number) => `Input ${h}×${w}`,
    whiteBlack: "white=0, black=1",
    featureTitle: (h: number, w: number) => `Feature map ${h}×${w}`,
    negResponse: "Negative response",
    posResponse: "Positive response",
    poolTitle: (h: number, w: number) => `Max pooling (2×2, stride 2) → ${h}×${w}`,
    poolNote: "Pooling has no trainable parameters: each 2×2 window keeps its maximum, highlighting the strongest response while reducing resolution.",
  },
} as const;

type PatternId = "edgeV" | "edgeH" | "corner" | "diagonal" | "dot" | "checker";

const PATTERNS: { id: PatternId; grid: number[][] }[] = [
  {
    id: "edgeV",
    grid: [
      [0, 0, 0, 1, 1, 1],
      [0, 0, 0, 1, 1, 1],
      [0, 0, 0, 1, 1, 1],
      [0, 0, 0, 1, 1, 1],
      [0, 0, 0, 1, 1, 1],
      [0, 0, 0, 1, 1, 1],
    ],
  },
  {
    id: "edgeH",
    grid: [
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1],
    ],
  },
  {
    id: "corner",
    grid: [
      [1, 1, 1, 0, 0, 0],
      [1, 1, 1, 0, 0, 0],
      [1, 1, 1, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
    ],
  },
  {
    id: "diagonal",
    grid: [
      [0, 0, 0, 0, 0, 1],
      [0, 0, 0, 0, 1, 1],
      [0, 0, 0, 1, 1, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 1, 1, 0, 0, 0],
      [1, 1, 0, 0, 0, 0],
    ],
  },
  {
    id: "dot",
    grid: [
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 0, 1, 1, 0, 0],
      [0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0],
    ],
  },
  {
    id: "checker",
    grid: [
      [0, 1, 0, 1, 0, 1],
      [1, 0, 1, 0, 1, 0],
      [0, 1, 0, 1, 0, 1],
      [1, 0, 1, 0, 1, 0],
      [0, 1, 0, 1, 0, 1],
      [1, 0, 1, 0, 1, 0],
    ],
  },
];

interface KernelPreset {
  id: string;
  k: number[][];
}

const KERNELS: KernelPreset[] = [
  { id: "sobelV", k: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]] },
  { id: "sobelH", k: [[-1, -2, -1], [0, 0, 0], [1, 2, 1]] },
  { id: "diag", k: [[0, 1, 1], [-1, 0, 1], [-1, -1, 0]] },
  { id: "laplace", k: [[0, 1, 0], [1, -4, 1], [0, 1, 0]] },
  { id: "blur", k: [[1 / 9, 1 / 9, 1 / 9], [1 / 9, 1 / 9, 1 / 9], [1 / 9, 1 / 9, 1 / 9]] },
];

function conv2d(
  grid: number[][],
  kernel: number[][],
  padding: number,
  stride: number
): number[][] {
  const H = grid.length;
  const W = grid[0].length;
  const K = kernel.length;
  const padded: number[][] = Array.from({ length: H + 2 * padding }, (_, i) =>
    Array.from({ length: W + 2 * padding }, (_, j) => {
      const ii = i - padding;
      const jj = j - padding;
      return ii >= 0 && ii < H && jj >= 0 && jj < W ? grid[ii][jj] : 0;
    })
  );
  const outH = Math.floor((H + 2 * padding - K) / stride) + 1;
  const outW = Math.floor((W + 2 * padding - K) / stride) + 1;
  const out: number[][] = [];
  for (let i = 0; i < outH; i++) {
    const row: number[] = [];
    for (let j = 0; j < outW; j++) {
      let s = 0;
      for (let m = 0; m < K; m++) {
        for (let n = 0; n < K; n++) {
          s += padded[i * stride + m][j * stride + n] * kernel[m][n];
        }
      }
      row.push(s);
    }
    out.push(row);
  }
  return out;
}

function maxPool(grid: number[][], size = 2): number[][] {
  const H = Math.floor(grid.length / size) * size;
  const W = Math.floor(grid[0].length / size) * size;
  const out: number[][] = [];
  for (let i = 0; i < H; i += size) {
    const row: number[] = [];
    for (let j = 0; j < W; j += size) {
      let m = -Infinity;
      for (let a = 0; a < size; a++)
        for (let b = 0; b < size; b++) m = Math.max(m, grid[i + a][j + b]);
      row.push(m);
    }
    out.push(row);
  }
  return out;
}

function GridView({
  title,
  grid,
  colorScale,
  cellLabel,
  compact,
}: {
  title: string;
  grid: number[][];
  colorScale: "gray" | "diverging";
  cellLabel?: boolean;
  compact?: boolean;
}) {
  const n = grid[0]?.length ?? 0;
  const maxAbs = Math.max(
    1e-6,
    ...grid.flat().map((v) => Math.abs(v))
  );
  const cell = compact ? 30 : Math.max(22, Math.min(44, 280 / Math.max(n, 1)));
  const pad = 1;
  const W = n * (cell + pad) + pad;
  const H = grid.length * (cell + pad) + pad;

  const color = (v: number): string => {
    if (colorScale === "gray") {
      const g = Math.round(255 * (1 - Math.max(0, Math.min(1, v))));
      return `rgb(${g},${g},${g})`;
    }
    // diverging: blue (neg) - white - orange (pos)
    const t = v / maxAbs; // [-1, 1]
    if (t >= 0) {
      const mix = (a: number, b: number) => Math.round(a + (b - a) * t);
      return `rgb(${mix(255, 224)},${mix(255, 102)},${mix(255, 42)})`;
    }
    const u = -t;
    const mix = (a: number, b: number) => Math.round(a + (b - a) * u);
    return `rgb(${mix(255, 43)},${mix(255, 70)},${mix(255, 200)})`;
  };

  const textColor = (v: number): string => {
    if (colorScale === "gray") return v > 0.55 ? "#fff" : "#111";
    return Math.abs(v) / maxAbs > 0.6 ? "#fff" : "#111";
  };

  return (
    <div>
      <div className="mb-1.5 text-xs font-semibold">{title}</div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full rounded-md border border-border"
        style={{ maxWidth: n * (cell + pad) + pad + 2 }}
      >
        {/* padding visual hint */}
        <rect x={0} y={0} width={W} height={H} fill="#f4f4f5" />
        {grid.map((row, i) =>
          row.map((v, j) => (
            <g key={`${i}-${j}`}>
              <rect
                x={pad + j * (cell + pad)}
                y={pad + i * (cell + pad)}
                width={cell}
                height={cell}
                fill={color(v)}
                stroke="#d4d4d8"
                strokeWidth="0.5"
              />
              {cellLabel && (
                <text
                  x={pad + j * (cell + pad) + cell / 2}
                  y={pad + i * (cell + pad) + cell / 2 + 3}
                  fontSize={cell < 30 ? 7 : 8.5}
                  textAnchor="middle"
                  fill={textColor(v)}
                  pointerEvents="none"
                >
                  {Math.abs(v) < 0.005 ? "0" : v.toFixed(1)}
                </text>
              )}
            </g>
          ))
        )}
      </svg>
    </div>
  );
}

export function CNNExplorer() {
  const { locale } = useLocale();
  const t = T[locale];
  const [patternId, setPatternId] = useState<PatternId>("edgeV");
  const [kernelId, setKernelId] = useState("sobelV");
  const [padding, setPadding] = useState(1);
  const [stride, setStride] = useState(1);
  const [showPool, setShowPool] = useState(false);

  const pattern = PATTERNS.find((p) => p.id === patternId)!;
  const baseKernel = KERNELS.find((k) => k.id === kernelId)!;
  const [customKernel, setCustomKernel] = useState<number[][]>(baseKernel.k);

  const activeKernel = useMemo(() => {
    // if kernel preset changed, adopt its weights (handled in setter below)
    return customKernel;
  }, [customKernel]);

  const selectKernel = (id: string) => {
    const found = KERNELS.find((k) => k.id === id);
    if (!found) return;
    setKernelId(id);
    setCustomKernel(found.k.map((row) => [...row]));
  };

  const feature = useMemo(
    () => conv2d(pattern.grid, activeKernel, padding, stride),
    [pattern, activeKernel, padding, stride]
  );
  const pooled = useMemo(() => maxPool(feature, 2), [feature]);
  const outH = feature.length;
  const outW = feature[0]?.length ?? 0;
  const inH = pattern.grid.length;
  const inW = pattern.grid[0].length;
  const K = activeKernel.length;
  const expectedOut = Math.floor((inH + 2 * padding - K) / stride) + 1;

  return (
    <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      {/* controls */}
      <div className="mb-4 flex flex-wrap gap-x-6 gap-y-3">
        <div>
          <div className="mb-1.5 text-xs font-medium text-foreground-muted">{t.patternLabel}</div>
          <div className="flex flex-wrap gap-1.5">
            {PATTERNS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPatternId(p.id)}
                className={`rounded-md border px-2.5 py-1 text-xs ${
                  patternId === p.id
                    ? "border-accent bg-accent-soft font-medium text-accent"
                    : "border-border text-foreground-muted hover:border-border-strong"
                }`}
              >
                {t.patternNames[p.id]}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-1.5 text-xs font-medium text-foreground-muted">{t.kernelLabel}</div>
          <div className="flex flex-wrap gap-1.5">
            {KERNELS.map((k) => (
              <button
                key={k.id}
                type="button"
                onClick={() => selectKernel(k.id)}
                className={`rounded-md border px-2.5 py-1 text-xs ${
                  kernelId === k.id
                    ? "border-viz-orange bg-[#fdf3e8] font-medium text-viz-orange"
                    : "border-border text-foreground-muted hover:border-border-strong"
                }`}
              >
                {t.kernelNames[k.id as keyof typeof t.kernelNames]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
        {/* Kernel editor */}
        <div>
          <div className="mb-1.5 text-xs font-semibold">{t.editKernel}</div>
          <div className="grid w-fit grid-cols-3 gap-1">
            {activeKernel.map((row, i) =>
              row.map((v, j) => (
                <input
                  key={`${i}-${j}`}
                  type="number"
                  step={0.1}
                  value={Number(v.toFixed(2))}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (!Number.isFinite(val)) return;
                    setKernelId("custom");
                    setCustomKernel((prev) =>
                      prev.map((r, ri) => r.map((c, ci) => (ri === i && ci === j ? val : c)))
                    );
                  }}
                  className="h-9 w-12 rounded border border-border bg-surface-subtle text-center font-mono text-xs outline-none focus:border-accent/60"
                  aria-label={`kernel row ${i + 1} col ${j + 1}`}
                />
              ))
            )}
          </div>
          <div className="mt-3 max-w-[190px] space-y-3">
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-foreground-muted">{t.padding}</span>
                <span className="font-mono">{padding}</span>
              </div>
              <div className="flex gap-1.5">
                {[0, 1, 2].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPadding(p)}
                    className={`rounded border px-2.5 py-0.5 text-xs ${
                      padding === p
                        ? "border-accent bg-accent-soft text-accent"
                        : "border-border text-foreground-muted"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-foreground-muted">{t.stride}</span>
                <span className="font-mono">{stride}</span>
              </div>
              <div className="flex gap-1.5">
                {[1, 2].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStride(s)}
                    className={`rounded border px-2.5 py-0.5 text-xs ${
                      stride === s
                        ? "border-accent bg-accent-soft text-accent"
                        : "border-border text-foreground-muted"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs text-foreground-muted">
              <input
                type="checkbox"
                checked={showPool}
                onChange={(e) => setShowPool(e.target.checked)}
                className="accent-[var(--accent)]"
              />
              {t.showPool}
            </label>
          </div>

          <div className="mt-4 rounded-lg border border-border bg-surface-subtle/50 px-3 py-2 font-mono text-[11px] leading-relaxed text-foreground-muted">
            H_out = ⌊(H + 2P − K) / S⌋ + 1
            <br />
            = ⌊({inH} + 2·{padding} − {K}) / {stride}⌋ + 1 = {expectedOut}
          </div>
        </div>

        {/* Visualizations */}
        <div>
          <div className="flex flex-wrap items-start gap-4">
            <div>
              <GridView
                title={t.inputTitle(inH, inW)}
                grid={pattern.grid.map((r) => [...r])}
                colorScale="gray"
                compact
              />
              <div className="mt-1 text-[10px] text-foreground-faint">{t.whiteBlack}</div>
            </div>
            <div className="flex items-center self-center text-lg text-foreground-faint">→</div>
            <div>
              <GridView
                title={t.featureTitle(outH, outW)}
                grid={feature}
                colorScale="diverging"
                cellLabel
                compact
              />
              <div className="mt-1 flex items-center gap-2 text-[10px] text-foreground-faint">
                <span className="inline-block h-2 w-2 rounded-sm bg-[#2b46c8]" /> {t.negResponse}
                <span className="inline-block h-2 w-2 rounded-sm bg-white ring-1 ring-border" /> ≈0
                <span className="inline-block h-2 w-2 rounded-sm bg-[#e0662a]" /> {t.posResponse}
              </div>
            </div>
          </div>

          {showPool && pooled.length > 0 && (
            <div className="mt-4">
              <div className="mb-1.5 text-xs font-semibold">
                {t.poolTitle(pooled.length, pooled[0]?.length ?? 0)}
              </div>
              <GridView
                title=""
                grid={pooled}
                colorScale="diverging"
                cellLabel
                compact
              />
              <p className="mt-1 text-[11px] text-foreground-faint">
                {t.poolNote}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
