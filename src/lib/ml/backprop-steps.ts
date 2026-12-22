/** A fixed tiny network whose full forward/backward pass is exposed step by step.
 *  Shape 2 → 2 → 2 → 1 with tanh hidden activations and squared error loss,
 *  so every scalar in the graph can be shown to the learner. */

export interface NetParams {
  w1: number[][]; // [2 hidden][2 inputs]
  b1: number[]; // [2]
  w2: number[][]; // [1 output][2 hidden]
  b2: number[]; // [1]
}

export interface NetExample {
  x: [number, number];
  target: number;
}

export interface ForwardStep {
  x: [number, number];
  z1: number[]; // pre-activation hidden
  a1: number[]; // hidden activations
  z2: number[]; // output pre-activation
  a2: number; // prediction
  loss: number;
  dz2: number; // dL/da2 * da2/dz2 = 2(a2 - t) * 1
}

export interface BackwardStep {
  dLossDa2: number;
  da2Dz2: number;
  dz2: number;
  hidden: {
    index: number;
    dz1: number; // dL/dz1_j
    da1Dz1: number; // tanh'
    gradW: [number, number]; // dL/dw1_j
    gradB: number; // dL/db1_j
    contribution: number; // dz2 * w2[0][j] (upstream passed through W2)
  }[];
  gradW2: [number, number];
  gradB2: number;
}

export function forwardSteps(p: NetParams, ex: NetExample): ForwardStep {
  const z1 = p.w1.map((row, j) => row[0] * ex.x[0] + row[1] * ex.x[1] + p.b1[j]);
  const a1 = z1.map((v) => Math.tanh(v));
  const z2v = p.w2[0][0] * a1[0] + p.w2[0][1] * a1[1] + p.b2[0];
  const a2 = z2v;
  const loss = (a2 - ex.target) ** 2;
  const dz2 = 2 * (a2 - ex.target);
  return { x: ex.x, z1, a1, z2: [z2v], a2, loss, dz2 };
}

export function backwardSteps(p: NetParams, ex: NetExample, f: ForwardStep): BackwardStep {
  const dLossDa2 = 2 * (f.a2 - ex.target);
  const da2Dz2 = 1;
  const dz2 = f.dz2;
  const hidden = f.a1.map((a, j) => {
    const da1Dz1 = 1 - a * a; // tanh'
    const contribution = dz2 * p.w2[0][j];
    const dz1 = contribution * da1Dz1;
    return {
      index: j,
      dz1,
      da1Dz1,
      gradW: [dz1 * ex.x[0], dz1 * ex.x[1]] as [number, number],
      gradB: dz1,
      contribution,
    };
  });
  const gradW2: [number, number] = [dz2 * f.a1[0], dz2 * f.a1[1]];
  return {
    dLossDa2,
    da2Dz2,
    dz2,
    hidden,
    gradW2,
    gradB2: dz2,
  };
}

/** Numerical gradient check for W1 to prove the chain rule numbers are right. */
export function numericalGradW1(
  p: NetParams,
  ex: NetExample,
  j: number,
  k: number,
  eps = 1e-5
): number {
  const lossOf = (params: NetParams) => {
    const f = forwardSteps(params, ex);
    return f.loss;
  };
  const plus: NetParams = {
    ...p,
    w1: p.w1.map((row, ri) => row.map((v, ci) => (ri === j && ci === k ? v + eps : v))),
  };
  const minus: NetParams = {
    ...p,
    w1: p.w1.map((row, ri) => row.map((v, ci) => (ri === j && ci === k ? v - eps : v))),
  };
  return (lossOf(plus) - lossOf(minus)) / (2 * eps);
}

export const DEFAULT_PARAMS: NetParams = {
  w1: [
    [0.5, -0.3],
    [0.2, 0.8],
  ],
  b1: [0.1, -0.2],
  w2: [[0.7, -0.6]],
  b2: [0.05],
};

export const DEFAULT_EXAMPLE: NetExample = { x: [1.2, -0.8], target: 0.6 };

export function applyStep(
  p: NetParams,
  b: BackwardStep,
  lr: number
): NetParams {
  return {
    w1: p.w1.map((row, j) =>
      row.map((v, k) => v - lr * b.hidden[j].gradW[k])
    ),
    b1: p.b1.map((v, j) => v - lr * b.hidden[j].gradB),
    w2: [p.w2[0].map((v, k) => v - lr * b.gradW2[k])],
    b2: [p.b2[0] - lr * b.gradB2],
  };
}
