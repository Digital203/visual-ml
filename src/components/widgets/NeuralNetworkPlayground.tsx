"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DATASETS, generateDataset, type DatasetId } from "@/lib/ml/datasets";
import {
  trainAndEvaluate,
  predictProbability,
  type ActivationName,
  type NetworkConfig,
} from "@/lib/ml/nn";
import { Play, RotateCcw, Plus, Minus } from "lucide-react";
import { useLocale } from "@/lib/i18n/provider";

const DOMAIN = 3.2; // world coords [-DOMAIN, DOMAIN] mapped to canvas
const CANVAS_SIZE = 420;

const T = {
  zh: {
    canvasAria: "决策边界可视化",
    canvasLegend: "背景：模型预测概率（蓝→橙） · 白线：决策边界",
    trainLoss: "训练损失",
    trainAcc: "训练准确率",
    testLoss: "测试损失",
    testAcc: "测试准确率",
    dataset: "数据集",
    archTitle: (n: number) => `隐藏层结构（参数量 ${n}）`,
    layer: "层",
    lessNeurons: "减少神经元",
    moreNeurons: "增加神经元",
    activation: "激活函数",
    learningRate: "学习率",
    epochs: "训练轮数",
    batchSize: "批大小",
    l2: "L2 正则",
    noise: "数据噪声",
    retrain: "重新初始化并训练",
    reset: "重置",
    retrainNote:
      "所有参数变化都会立即用真实的前向 / 反向传播重新训练网络并重绘决策边界。",
    lossCurveTitle: "训练损失曲线（每个 epoch 的平均二元交叉熵）",
  },
  en: {
    canvasAria: "Decision boundary visualization",
    canvasLegend:
      "Background: model predicted probability (blue→orange) · White line: decision boundary",
    trainLoss: "Train loss",
    trainAcc: "Train accuracy",
    testLoss: "Test loss",
    testAcc: "Test accuracy",
    dataset: "Dataset",
    archTitle: (n: number) => `Hidden layer structure (${n} params)`,
    layer: "layer",
    lessNeurons: "Fewer neurons",
    moreNeurons: "More neurons",
    activation: "Activation",
    learningRate: "Learning rate",
    epochs: "Training epochs",
    batchSize: "Batch size",
    l2: "L2 regularization",
    noise: "Data noise",
    retrain: "Re-initialize & train",
    reset: "Reset",
    retrainNote:
      "Every parameter change immediately retrains the network with real forward / back-propagation and redraws the decision boundary.",
    lossCurveTitle: "Training loss curve (mean binary cross-entropy per epoch)",
  },
} as const;

const ACTIVATIONS: { id: ActivationName; label: string }[] = [
  { id: "relu", label: "ReLU" },
  { id: "tanh", label: "Tanh" },
  { id: "sigmoid", label: "Sigmoid" },
];

export function NeuralNetworkPlayground() {
  const { locale } = useLocale();
  const t = T[locale];
  const [datasetId, setDatasetId] = useState<DatasetId>("xor");
  const [hidden, setHidden] = useState<number[]>([6, 4]);
  const [activation, setActivation] = useState<ActivationName>("tanh");
  const [learningRate, setLearningRate] = useState(0.5);
  const [epochs, setEpochs] = useState(100);
  const [batchSize, setBatchSize] = useState(16);
  const [l2, setL2] = useState(0);
  const [seed, setSeed] = useState(7);
  const [noise, setNoise] = useState(0.15);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const train = useMemo(() => generateDataset(datasetId, 140, noise, 100 + seed), [datasetId, noise, seed]);
  const test = useMemo(() => generateDataset(datasetId, 100, noise, 500 + seed), [datasetId, noise, seed]);

  const config: NetworkConfig = useMemo(
    () => ({
      hidden,
      activation,
      inputDim: 2,
      outputDim: 1,
      seed,
    }),
    [hidden, activation, seed]
  );

  const model = useMemo(() => {
    try {
      return trainAndEvaluate(config, train, test, {
        learningRate,
        epochs,
        batchSize,
        l2,
      });
    } catch {
      return null;
    }
  }, [config, train, test, learningRate, epochs, batchSize, l2]);

  const trained = useMemo(() => {
    if (!model) return null;
    return {
      loss: model.history[model.history.length - 1]?.loss ?? 0,
      accuracy: model.history[model.history.length - 1]?.accuracy ?? 0,
      testLoss: model.testLoss,
      testAccuracy: model.testAccuracy,
      history: model.history,
    };
  }, [model]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = CANVAS_SIZE * dpr;
    canvas.height = CANVAS_SIZE * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const toPx = (x: number, y: number): [number, number] => [
      ((x + DOMAIN) / (2 * DOMAIN)) * CANVAS_SIZE,
      ((DOMAIN - y) / (2 * DOMAIN)) * CANVAS_SIZE,
    ];
    const toWorld = (px: number, py: number): [number, number] => [
      (px / CANVAS_SIZE) * 2 * DOMAIN - DOMAIN,
      DOMAIN - (py / CANVAS_SIZE) * 2 * DOMAIN,
    ];

    // background heatmap
    if (model) {
      const RES = 56;
      const cell = CANVAS_SIZE / RES;
      for (let i = 0; i < RES; i++) {
        for (let j = 0; j < RES; j++) {
          const [wx, wy] = toWorld((i + 0.5) * cell, (j + 0.5) * cell);
          const p = predictProbability(model.mlp, wx, wy);
          // class 0 = blue-ish, class 1 = orange-ish
          const r = Math.round(43 + (224 - 43) * p);
          const g = Math.round(70 + (102 - 70) * p);
          const b = Math.round(200 + (42 - 200) * p);
          ctx.fillStyle = `rgb(${r},${g},${b})`;
          ctx.globalAlpha = 0.85;
          ctx.fillRect(i * cell, j * cell, cell + 0.6, cell + 0.6);
        }
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = "#f2f2ef";
      ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    }

    // decision boundary contour (p ≈ 0.5) via marching on the pixel grid
    if (model) {
      const RES = 56;
      const cell = CANVAS_SIZE / RES;
      const gridP: number[][] = [];
      for (let i = 0; i < RES; i++) {
        const row: number[] = [];
        for (let j = 0; j < RES; j++) {
          const [wx, wy] = toWorld((i + 0.5) * cell, (j + 0.5) * cell);
          row.push(predictProbability(model.mlp, wx, wy));
        }
        gridP.push(row);
      }
      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = 0.95;
      // Draw a boundary segment wherever neighbouring cells fall on opposite
      // sides of 0.5 — much cleaner than thresholding every uncertain pixel.
      for (let i = 0; i < RES - 1; i++) {
        for (let j = 0; j < RES - 1; j++) {
          const p00 = gridP[i][j];
          const p10 = gridP[i + 1][j];
          const p01 = gridP[i][j + 1];
          const p11 = gridP[i + 1][j + 1];
          const crosses =
            (p00 >= 0.5 && p11 < 0.5) ||
            (p00 < 0.5 && p11 >= 0.5) ||
            (p10 >= 0.5 && p01 < 0.5) ||
            (p10 < 0.5 && p01 >= 0.5);
          if (crosses) {
            ctx.fillRect((i + 0.5) * cell - 1.2, (j + 0.5) * cell - 1.2, 2.4, 2.4);
          }
        }
      }
      ctx.globalAlpha = 1;
    }

    // data points
    for (const pt of train) {
      const [px, py] = toPx(pt.x, pt.y);
      ctx.beginPath();
      ctx.arc(px, py, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = pt.label === 1 ? "#f59e0b" : "#2563eb";
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();
    }
  }, [model, train]);

  useEffect(() => {
    draw();
  }, [draw]);

  const addLayer = () => {
    if (hidden.length >= 4) return;
    setHidden([...hidden, 3]);
  };
  const removeLayer = () => {
    if (hidden.length <= 1) return;
    setHidden(hidden.slice(0, -1));
  };
  const setNeurons = (idx: number, delta: number) => {
    const next = [...hidden];
    next[idx] = Math.max(1, Math.min(8, next[idx] + delta));
    setHidden(next);
  };

  const paramCount = useMemo(() => {
    const dims = [2, ...hidden, 1];
    let p = 0;
    for (let i = 0; i < dims.length - 1; i++) p += dims[i] * dims[i + 1] + dims[i + 1];
    return p;
  }, [hidden]);

  const lossCurve = useMemo(() => {
    if (!trained || trained.history.length === 0) return "";
    const H = 110;
    const W = 420;
    const losses = trained.history.map((h) => h.loss);
    const maxL = Math.max(...losses, 1e-6);
    const minL = Math.min(...losses);
    return trained.history
      .map((h, i) => {
        const x = 8 + (i / Math.max(trained.history.length - 1, 1)) * (W - 16);
        const y = H - 8 - ((h.loss - minL) / Math.max(maxL - minL, 1e-9)) * (H - 20);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }, [trained]);

  return (
    <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,430px)_minmax(0,1fr)]">
        {/* Canvas */}
        <div>
          <div className="relative">
            <canvas
              ref={canvasRef}
              className="w-full rounded-lg border border-border"
              style={{ aspectRatio: "1 / 1" }}
              aria-label={t.canvasAria}
            />
            <div className="pointer-events-none absolute right-2 top-2 rounded bg-white/85 px-2 py-1 text-[10px] text-foreground-muted">
              {t.canvasLegend}
            </div>
          </div>
          <div className="mt-3 grid grid-cols-4 gap-2 text-center text-[11px]">
            <Stat label={t.trainLoss} value={trained ? trained.loss.toFixed(4) : "—"} />
            <Stat
              label={t.trainAcc}
              value={trained ? `${(trained.accuracy * 100).toFixed(0)}%` : "—"}
            />
            <Stat label={t.testLoss} value={trained ? trained.testLoss.toFixed(4) : "—"} />
            <Stat
              label={t.testAcc}
              value={trained ? `${(trained.testAccuracy * 100).toFixed(0)}%` : "—"}
            />
          </div>
        </div>

        {/* Controls */}
        <div className="space-y-4">
          {/* Dataset */}
          <div>
            <div className="mb-1.5 text-xs font-medium text-foreground-muted">{t.dataset}</div>
            <div className="flex flex-wrap gap-1.5">
              {DATASETS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDatasetId(d.id)}
                  className={`rounded-md border px-2.5 py-1 text-xs transition-colors ${
                    datasetId === d.id
                      ? "border-accent bg-accent-soft font-medium text-accent"
                      : "border-border bg-surface text-foreground-muted hover:border-border-strong"
                  }`}
                >
                  {d.title}
                </button>
              ))}
            </div>
            <p className="mt-1 text-[11px] text-foreground-faint">
              {DATASETS.find((d) => d.id === datasetId)?.description}
            </p>
          </div>

          {/* Architecture */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-medium text-foreground-muted">
                {t.archTitle(paramCount)}
              </span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={removeLayer}
                  className="inline-flex items-center gap-0.5 rounded border border-border px-1.5 py-0.5 text-[10px] text-foreground-muted hover:border-border-strong disabled:opacity-40"
                  disabled={hidden.length <= 1}
                >
                  <Minus size={10} /> {t.layer}
                </button>
                <button
                  type="button"
                  onClick={addLayer}
                  className="inline-flex items-center gap-0.5 rounded border border-border px-1.5 py-0.5 text-[10px] text-foreground-muted hover:border-border-strong disabled:opacity-40"
                  disabled={hidden.length >= 4}
                >
                  <Plus size={10} /> {t.layer}
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {hidden.map((n, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 rounded-lg border border-border bg-surface-subtle/60 px-2.5 py-1.5"
                >
                  <span className="text-[10px] text-foreground-faint">L{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => setNeurons(idx, -1)}
                    className="rounded p-0.5 text-foreground-muted hover:bg-surface"
                    aria-label={t.lessNeurons}
                  >
                    <Minus size={11} />
                  </button>
                  <span className="w-5 text-center font-mono text-xs">{n}</span>
                  <button
                    type="button"
                    onClick={() => setNeurons(idx, 1)}
                    className="rounded p-0.5 text-foreground-muted hover:bg-surface"
                    aria-label={t.moreNeurons}
                  >
                    <Plus size={11} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Activation */}
          <div>
            <div className="mb-1.5 text-xs font-medium text-foreground-muted">{t.activation}</div>
            <div className="flex gap-1.5">
              {ACTIVATIONS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setActivation(a.id)}
                  className={`rounded-md border px-2.5 py-1 text-xs transition-colors ${
                    activation === a.id
                      ? "border-accent bg-accent-soft font-medium text-accent"
                      : "border-border bg-surface text-foreground-muted hover:border-border-strong"
                  }`}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>

          {/* Hyperparams */}
          <div className="grid grid-cols-2 gap-3">
            <SliderField
              label={t.learningRate}
              value={learningRate}
              display={String(learningRate)}
              min={0.01}
              max={1.5}
              step={0.01}
              onChange={setLearningRate}
            />
            <SliderField
              label={t.epochs}
              value={epochs}
              display={String(epochs)}
              min={5}
              max={200}
              step={5}
              onChange={setEpochs}
            />
            <SliderField
              label={t.batchSize}
              value={batchSize}
              display={String(batchSize)}
              min={4}
              max={64}
              step={4}
              onChange={setBatchSize}
            />
            <SliderField
              label={t.l2}
              value={l2}
              display={l2.toFixed(3)}
              min={0}
              max={0.05}
              step={0.001}
              onChange={setL2}
            />
            <SliderField
              label={t.noise}
              value={noise}
              display={noise.toFixed(2)}
              min={0.02}
              max={0.5}
              step={0.01}
              onChange={setNoise}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSeed((s) => s + 1)}
              className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent-hover"
            >
              <Play size={13} /> {t.retrain}
            </button>
            <button
              type="button"
              onClick={() => {
                setHidden([6, 4]);
                setActivation("tanh");
                setLearningRate(0.5);
                setEpochs(100);
                setBatchSize(16);
                setL2(0);
                setNoise(0.15);
                setSeed(7);
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs text-foreground-muted hover:border-border-strong"
            >
              <RotateCcw size={13} /> {t.reset}
            </button>
          </div>
          <p className="text-[11px] text-foreground-faint">
            {t.retrainNote}
          </p>
        </div>
      </div>

      {/* Loss curve */}
      <div className="mt-5">
        <div className="mb-1.5 text-xs font-medium text-foreground-muted">
          {t.lossCurveTitle}
        </div>
        <svg viewBox="0 0 420 110" className="w-full rounded-lg border border-border bg-surface-subtle">
          <polyline points={lossCurve} fill="none" stroke="#7a3fc4" strokeWidth="2" strokeLinejoin="round" />
          <line x1="8" y1="102" x2="412" y2="102" stroke="#a1a1aa" strokeWidth="0.8" />
          <line x1="8" y1="8" x2="8" y2="102" stroke="#a1a1aa" strokeWidth="0.8" />
          <text x="412" y="110" fontSize="9" textAnchor="end" fill="#71717a">epoch</text>
          <text x="12" y="16" fontSize="9" fill="#71717a">loss</text>
        </svg>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-surface-subtle/60 px-1.5 py-1.5">
      <div className="text-[10px] text-foreground-faint">{label}</div>
      <div className="font-mono text-xs text-foreground">{value}</div>
    </div>
  );
}

function SliderField({
  label,
  value,
  display,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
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
