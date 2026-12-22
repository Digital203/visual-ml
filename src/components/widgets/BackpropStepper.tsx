"use client";

import { useMemo, useState } from "react";
import {
  DEFAULT_EXAMPLE,
  DEFAULT_PARAMS,
  forwardSteps,
  backwardSteps,
  numericalGradW1,
  applyStep,
  type NetParams,
} from "@/lib/ml/backprop-steps";
import { RotateCcw } from "lucide-react";
import { useLocale } from "@/lib/i18n/provider";

const F = (v: number) => v.toFixed(3);

const T = {
  zh: {
    netCaption: (x0: string, x1: string, target: number) =>
      `网络 2→2→1（tanh + 平方误差）· 样本 x = (${x0}, ${x1}), t = ${target}`,
    currentStep: (step: number, total: number, label: string) => `当前步：${step}/${total} — ${label}`,
    clickNextHint: "点击「下一步」开始",
    next: "下一步",
    updateOnce: (lr: number) => `用梯度更新一次（η=${lr}）`,
    reset: "重置",
    currentLoss: "当前损失：",
    graphAria: "反向传播计算图",
    gradPrefix: "∂L/∂·= ",
    linearOutput: "ŷ = z₂（线性输出）",
    lossLabel: (target: number) => `L = (ŷ − ${target})²`,
    forwardHeading: "前向传播（每一步的真实数值）",
    backwardHeading: "反向传播（链式法则，紫色 = 真实梯度）",
    outputIsLinear: "（输出是线性的）",
    throughW2: "上游过 w₂：",
    throughTanh: "过 tanh：",
    upstreamTimes: "上游·",
    leafGrads: "叶子梯度：",
    gradSep: "； ",
    gradCheckHeading: "梯度校验：解析梯度 vs 数值梯度（中心差分）",
    gradCheckLine: (name: string, analytic: string, numeric: string) =>
      `${name} 解析 ${analytic} · 数值 ${numeric} ✓`,
    gradCheckNote:
      "两者一致说明链式法则实现正确。点击「用梯度更新一次」，观察损失下降，再走一遍感受新数值。",
    stepLabels: [
      "① 输入 x",
      "② 隐藏层预激活 z₁ = W₁x + b₁",
      "③ 隐藏激活 a₁ = tanh(z₁)",
      "④ 输出预激活 z₂ = w₂·a₁ + b₂",
      "⑤ 预测 ŷ = z₂",
      "⑥ 损失 L = (ŷ − t)²",
      "⑦ 输出梯度 ∂L/∂ŷ → ∂L/∂z₂",
      "⑧ 回传过 w₂ → 隐藏层上游贡献",
      "⑨ 乘 tanh′(z₁) → ∂L/∂z₁ → 得到全部梯度",
      "⑩ 校验并更新参数",
    ],
  },
  en: {
    netCaption: (x0: string, x1: string, target: number) =>
      `Network 2→2→1 (tanh + squared error) · sample x = (${x0}, ${x1}), t = ${target}`,
    currentStep: (step: number, total: number, label: string) => `Step ${step}/${total} — ${label}`,
    clickNextHint: "Click \"Next\" to begin",
    next: "Next",
    updateOnce: (lr: number) => `One gradient step (η=${lr})`,
    reset: "Reset",
    currentLoss: "Current loss:",
    graphAria: "Backpropagation computation graph",
    gradPrefix: "∂L/∂·= ",
    linearOutput: "ŷ = z₂ (linear output)",
    lossLabel: (target: number) => `L = (ŷ − ${target})²`,
    forwardHeading: "Forward pass (real numbers at every step)",
    backwardHeading: "Backward pass (chain rule, violet = true gradient)",
    outputIsLinear: "(the output is linear)",
    throughW2: "Upstream through w₂: ",
    throughTanh: "Through tanh: ",
    upstreamTimes: "upstream·",
    leafGrads: "Leaf gradients: ",
    gradSep: "; ",
    gradCheckHeading: "Gradient check: analytic vs numerical (central difference)",
    gradCheckLine: (name: string, analytic: string, numeric: string) =>
      `${name} analytic ${analytic} · numeric ${numeric} ✓`,
    gradCheckNote:
      "Agreement between the two proves the chain rule is implemented correctly. Click \"One gradient step\", watch the loss drop, then walk through again to feel the new numbers.",
    stepLabels: [
      "① Input x",
      "② Hidden pre-activation z₁ = W₁x + b₁",
      "③ Hidden activation a₁ = tanh(z₁)",
      "④ Output pre-activation z₂ = w₂·a₁ + b₂",
      "⑤ Prediction ŷ = z₂",
      "⑥ Loss L = (ŷ − t)²",
      "⑦ Output gradient ∂L/∂ŷ → ∂L/∂z₂",
      "⑧ Backprop through w₂ → upstream contribution to the hidden layer",
      "⑨ Multiply tanh′(z₁) → ∂L/∂z₁ → all gradients obtained",
      "⑩ Verify and update the parameters",
    ],
  },
} as const;

function Node({
  x,
  y,
  label,
  value,
  grad,
  phase,
  highlight,
}: {
  x: number;
  y: number;
  label: string;
  value: string;
  grad?: string;
  phase: "forward" | "backward";
  highlight: boolean;
}) {
  const { locale } = useLocale();
  const t = T[locale];
  const showGrad = phase === "backward" && grad !== undefined;
  return (
    <g>
      <rect
        x={x - 44}
        y={y - 24}
        width={88}
        height={highlight ? 60 : 48}
        rx={10}
        fill={highlight ? "#fdf3e8" : "#ffffff"}
        stroke={highlight ? "#e0662a" : "#e4e4e7"}
        strokeWidth={highlight ? 2 : 1.2}
      />
      <text x={x} y={y - 9} fontSize="10" textAnchor="middle" fill="#71717a">
        {label}
      </text>
      <text x={x} y={y + 6} fontSize="12" textAnchor="middle" fontWeight="700" fill="#18181b" fontFamily="monospace">
        {value}
      </text>
      {showGrad && (
        <text x={x} y={y + 24} fontSize="10" textAnchor="middle" fontWeight="600" fill="#7a3fc4" fontFamily="monospace">
          {t.gradPrefix}
          {grad}
        </text>
      )}
    </g>
  );
}

export function BackpropStepper() {
  const { locale } = useLocale();
  const t = T[locale];
  const [params, setParams] = useState<NetParams>(DEFAULT_PARAMS);
  const [step, setStep] = useState(0);
  const [lr] = useState(0.1);

  const fwd = useMemo(() => forwardSteps(params, DEFAULT_EXAMPLE), [params]);
  const bwd = useMemo(() => backwardSteps(params, DEFAULT_EXAMPLE, fwd), [params, fwd]);

  // 10 steps: 5 forward (z1a, z1b -> a1a, a1b -> out), 1 loss, then backward: dz2, dh1, dh0+grads, update
  const totalSteps = 10;

  const numChecks = useMemo(
    () => ({
      w100: { analytic: bwd.hidden[0].gradW[0], numeric: numericalGradW1(params, DEFAULT_EXAMPLE, 0, 0) },
      w111: { analytic: bwd.hidden[1].gradW[1], numeric: numericalGradW1(params, DEFAULT_EXAMPLE, 1, 1) },
    }),
    [params, bwd]
  );

  const doStep = () => {
    if (step < totalSteps) setStep(step + 1);
  };
  const doUpdate = () => {
    setParams((p) => {
      const f = forwardSteps(p, DEFAULT_EXAMPLE);
      const b = backwardSteps(p, DEFAULT_EXAMPLE, f);
      return applyStep(p, b, lr);
    });
    setStep(0);
  };

  const reset = () => {
    setParams(DEFAULT_PARAMS);
    setStep(0);
  };

  const fwdVisible = Math.min(step, 6); // 0..6 forward items
  const phase: "forward" | "backward" = step <= 6 ? "forward" : "backward";
  const bStep = Math.max(0, step - 6);

  // edge weights visual
  const edge = (x1: number, y1: number, x2: number, y2: number, w: number, active: boolean) => {
    const mag = Math.min(Math.abs(w) * 1.6, 4);
    return (
      <g key={`${x1}-${y1}-${x2}-${y2}`}>
        <line
          x1={x1} y1={y1} x2={x2} y2={y2}
          stroke={w >= 0 ? "#2b46c8" : "#cf3a6b"}
          strokeWidth={0.6 + mag}
          opacity={active ? 0.85 : 0.35}
        />
        <text
          x={(x1 + x2) / 2 + (x2 > x1 ? 0 : 0)}
          y={(y1 + y2) / 2 - 4}
          fontSize="9"
          textAnchor="middle"
          fill={w >= 0 ? "#2b46c8" : "#cf3a6b"}
          fontFamily="monospace"
        >
          {F(w)}
        </text>
      </g>
    );
  };

  const X0 = 70, X1 = 230, X2 = 390, X3 = 540;
  const yA0 = 70, yA1 = 170, yB0 = 70, yB1 = 170, yOut = 120;

  return (
    <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <span className="text-xs font-semibold">
          {t.netCaption(F(DEFAULT_EXAMPLE.x[0]), F(DEFAULT_EXAMPLE.x[1]), DEFAULT_EXAMPLE.target)}
        </span>
        <span className="ml-auto text-[11px] text-foreground-faint">
          {t.currentStep(step, totalSteps, step === 0 ? t.clickNextHint : t.stepLabels[step - 1])}
        </span>
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={doStep}
          disabled={step >= totalSteps}
          className="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent-hover disabled:opacity-40"
        >
          {t.next}
        </button>
        <button
          type="button"
          onClick={doUpdate}
          disabled={step < totalSteps}
          className="rounded-md bg-viz-violet px-3 py-1.5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-40"
        >
          {t.updateOnce(lr)}
        </button>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs text-foreground-muted hover:border-border-strong"
        >
          <RotateCcw size={13} /> {t.reset}
        </button>
        <div className="ml-auto flex items-center gap-3 text-xs">
          <span>{t.currentLoss}</span>
          <span className="font-mono font-semibold">{F(fwd.loss)}</span>
        </div>
      </div>

      {/* computation graph */}
      <svg viewBox="0 0 620 240" className="w-full rounded-lg border border-border bg-surface-subtle/30" role="img" aria-label={t.graphAria}>
        {/* forward edges */}
        {fwdVisible >= 2 && (
          <>
            {edge(X0, yA0, X1, yB0, params.w1[0][0], true)}
            {edge(X0, yA0, X1, yB1, params.w1[1][0], true)}
            {edge(X0, yA1, X1, yB0, params.w1[0][1], true)}
            {edge(X0, yA1, X1, yB1, params.w1[1][1], true)}
          </>
        )}
        {fwdVisible >= 4 && (
          <>
            {edge(X1, yB0, X2, yOut, params.w2[0][0], bStep >= 2)}
            {edge(X1, yB1, X2, yOut, params.w2[0][1], bStep >= 2)}
          </>
        )}

        {/* input nodes */}
        <Node x={X0} y={yA0} label="x₁" value={F(DEFAULT_EXAMPLE.x[0])} phase="forward" highlight={step === 1} />
        <Node x={X0} y={yA1} label="x₂" value={F(DEFAULT_EXAMPLE.x[1])} phase="forward" highlight={step === 1} />

        {fwdVisible >= 2 && (
          <>
            <Node x={X1 - 0} y={yB0 - 40} label="z₁⁽¹⁾ = w₁⁽¹⁾·x + b₁⁽¹⁾" value={F(fwd.z1[0])} phase={phase} grad={bStep >= 3 ? F(bwd.hidden[0].dz1) : undefined} highlight={step === 2 || bStep === 3} />
            <Node x={X1 + 0} y={yB1 + 40} label="z₁⁽²⁾" value={F(fwd.z1[1])} phase={phase} grad={bStep >= 3 ? F(bwd.hidden[1].dz1) : undefined} highlight={step === 2 || bStep === 3} />
          </>
        )}
        {fwdVisible >= 3 && (
          <>
            <Node x={X1 + 115} y={yB0 - 40} label="a₁⁽¹⁾ = tanh(z₁⁽¹⁾)" value={F(fwd.a1[0])} phase={phase} grad={bStep >= 3 ? `tanh′=${F(bwd.hidden[0].da1Dz1)}` : undefined} highlight={step === 3 || bStep === 3} />
            <Node x={X1 + 115} y={yB1 + 40} label="a₁⁽²⁾ = tanh(z₁⁽²⁾)" value={F(fwd.a1[1])} phase={phase} grad={bStep >= 3 ? `tanh′=${F(bwd.hidden[1].da1Dz1)}` : undefined} highlight={step === 3 || bStep === 3} />
          </>
        )}
        {fwdVisible >= 4 && (
          <Node x={X2 + 60} y={yOut} label={t.linearOutput} value={F(fwd.a2)} phase={phase} grad={bStep >= 1 ? F(bwd.dz2) : undefined} highlight={step === 4 || step === 5 || bStep === 1} />
        )}
        {fwdVisible >= 6 && (
          <Node x={X3 + 30} y={yOut} label={t.lossLabel(DEFAULT_EXAMPLE.target)} value={F(fwd.loss)} phase={phase} grad="1" highlight={step === 6 || bStep >= 1} />
        )}
      </svg>

      {/* live numeric breakdown */}
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-border bg-surface p-3 font-mono text-[11px] leading-relaxed">
          <div className="mb-1 font-sans text-xs font-semibold text-foreground">{t.forwardHeading}</div>
          <div className={step >= 2 ? "" : "text-foreground-faint"}>
            z₁⁽¹⁾ = {F(params.w1[0][0])}·{F(DEFAULT_EXAMPLE.x[0])} + ({F(params.w1[0][1])})·({F(DEFAULT_EXAMPLE.x[1])}) + {F(params.b1[0])} = <b>{step >= 2 ? F(fwd.z1[0]) : "?"}</b>
          </div>
          <div className={step >= 2 ? "" : "text-foreground-faint"}>
            z₁⁽²⁾ = {F(params.w1[1][0])}·{F(DEFAULT_EXAMPLE.x[0])} + ({F(params.w1[1][1])})·({F(DEFAULT_EXAMPLE.x[1])}) + {F(params.b1[1])} = <b>{step >= 2 ? F(fwd.z1[1]) : "?"}</b>
          </div>
          <div className={step >= 3 ? "" : "text-foreground-faint"}>
            a₁⁽¹⁾ = tanh({step >= 2 ? F(fwd.z1[0]) : "?"}) = <b>{step >= 3 ? F(fwd.a1[0]) : "?"}</b>
          </div>
          <div className={step >= 3 ? "" : "text-foreground-faint"}>
            a₁⁽²⁾ = tanh({step >= 2 ? F(fwd.z1[1]) : "?"}) = <b>{step >= 3 ? F(fwd.a1[1]) : "?"}</b>
          </div>
          <div className={step >= 4 ? "" : "text-foreground-faint"}>
            ŷ = {F(params.w2[0][0])}·{step >= 3 ? F(fwd.a1[0]) : "?"} + ({F(params.w2[0][1])})·{step >= 3 ? F(fwd.a1[1]) : "?"} + {F(params.b2[0])} = <b>{step >= 4 ? F(fwd.a2) : "?"}</b>
          </div>
          <div className={step >= 6 ? "text-accent" : "text-foreground-faint"}>
            L = ({step >= 4 ? F(fwd.a2) : "?"} − {DEFAULT_EXAMPLE.target})² = <b>{step >= 6 ? F(fwd.loss) : "?"}</b>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-surface p-3 font-mono text-[11px] leading-relaxed">
          <div className="mb-1 font-sans text-xs font-semibold text-foreground">{t.backwardHeading}</div>
          <div className={bStep >= 1 ? "text-viz-violet" : "text-foreground-faint"}>
            ∂L/∂ŷ = 2(ŷ−t) = 2·({step >= 4 ? F(fwd.a2) : "?"}−{DEFAULT_EXAMPLE.target}) = <b>{bStep >= 1 ? F(bwd.dLossDa2) : "?"}</b>
          </div>
          <div className={bStep >= 1 ? "text-viz-violet" : "text-foreground-faint"}>
            ∂L/∂z₂ = ∂L/∂ŷ · 1 = <b>{bStep >= 1 ? F(bwd.dz2) : "?"}</b>{t.outputIsLinear}
          </div>
          <div className={bStep >= 2 ? "text-viz-violet" : "text-foreground-faint"}>
            {t.throughW2}∂L/∂a₁⁽¹⁾ = ∂L/∂z₂·w₂⁽¹⁾ = {bStep >= 1 ? F(bwd.dz2) : "?"}·{F(params.w2[0][0])} = <b>{bStep >= 2 ? F(bwd.hidden[0].contribution) : "?"}</b>
          </div>
          <div className={bStep >= 2 ? "text-viz-violet" : "text-foreground-faint"}>
            ∂L/∂a₁⁽²⁾ = ∂L/∂z₂·w₂⁽²⁾ = <b>{bStep >= 2 ? F(bwd.hidden[1].contribution) : "?"}</b>
          </div>
          <div className={bStep >= 3 ? "text-viz-violet" : "text-foreground-faint"}>
            {t.throughTanh}∂L/∂z₁⁽¹⁾ = {t.upstreamTimes}(1−tanh²) = {bStep >= 2 ? F(bwd.hidden[0].contribution) : "?"}·(1−{step >= 3 ? F(fwd.a1[0]) : "?"}²) = <b>{bStep >= 3 ? F(bwd.hidden[0].dz1) : "?"}</b>
          </div>
          <div className={bStep >= 3 ? "text-viz-violet" : "text-foreground-faint"}>
            ∂L/∂z₁⁽²⁾ = <b>{bStep >= 3 ? F(bwd.hidden[1].dz1) : "?"}</b>
          </div>
          <div className={bStep >= 3 ? "" : "text-foreground-faint"}>
            {t.leafGrads}∂L/∂w₁⁽¹⁾ˣ¹ = ∂L/∂z₁⁽¹⁾·x₁ = <b>{bStep >= 3 ? F(bwd.hidden[0].gradW[0]) : "?"}</b>{t.gradSep}
            ∂L/∂w₂⁽¹⁾ = ∂L/∂z₂·a₁⁽¹⁾ = <b>{bStep >= 3 ? F(bwd.gradW2[0]) : "?"}</b>
          </div>
        </div>
      </div>

      {/* gradient check */}
      {bStep >= 4 && (
        <div className="mt-3 rounded-lg border border-success/30 bg-success-soft px-3 py-2.5 text-xs">
          <div className="mb-1 font-semibold text-success">{t.gradCheckHeading}</div>
          <div className="grid gap-x-6 font-mono text-[11px] sm:grid-cols-2">
            <div>{t.gradCheckLine("∂L/∂w₁⁽¹⁾ˣ¹", F(numChecks.w100.analytic), F(numChecks.w100.numeric))}</div>
            <div>{t.gradCheckLine("∂L/∂w₁⁽²⁾ˣ²", F(numChecks.w111.analytic), F(numChecks.w111.numeric))}</div>
          </div>
          <div className="mt-1.5 text-foreground-muted">
            {t.gradCheckNote}
          </div>
        </div>
      )}
    </div>
  );
}
