export interface Point2D {
  x: number;
  y: number;
}

export interface LossSurface {
  id: string;
  title: string;
  titleZh: string;
  description: string;
  /** f(w1, w2) */
  f: (w1: number, w2: number) => number;
  /** analytic gradient [df/dw1, df/dw2] */
  grad: (w1: number, w2: number) => [number, number];
  /** suggested plot range for both axes */
  range: [number, number];
  /** suggested starting point */
  start: [number, number];
  /** suggested learning rate */
  defaultLr: number;
  optima?: [number, number][];
}

export const SURFACES: LossSurface[] = [
  {
    id: "quadratic",
    title: "Quadratic bowl",
    titleZh: "二次曲面（碗状）",
    description:
      "f(w1, w2) = 0.5·w1² + 2·w2²。一个简单的凸二次函数，梯度线性依赖于参数，适合观察学习率的影响。",
    f: (w1, w2) => 0.5 * w1 * w1 + 2 * w2 * w2,
    grad: (w1, w2) => [w1, 4 * w2],
    range: [-5, 5],
    start: [-4, 4],
    defaultLr: 0.1,
    optima: [[0, 0]],
  },
  {
    id: "rosenbrock",
    title: "Rosenbrock valley",
    titleZh: "Rosenbrock 香蕉谷",
    description:
      "f(w1, w2) = (1 − w1)² + 100·(w2 − w1²)²。经典的病态优化测试函数，存在一条狭窄的弯曲山谷，对学习率非常敏感。",
    f: (w1, w2) => (1 - w1) ** 2 + 100 * (w2 - w1 * w1) ** 2,
    grad: (w1, w2) => [
      -2 * (1 - w1) - 400 * w1 * (w2 - w1 * w1),
      200 * (w2 - w1 * w1),
    ],
    range: [-2, 2],
    start: [-1.5, 1.5],
    defaultLr: 0.001,
    optima: [[1, 1]],
  },
  {
    id: "saddle",
    title: "Saddle point",
    titleZh: "鞍点曲面",
    description:
      "f(w1, w2) = w1² − w2²。沿 w1 方向是极小，沿 w2 方向是极大。鞍点附近梯度很小，是理解高维非凸优化的好例子。",
    f: (w1, w2) => w1 * w1 - w2 * w2,
    grad: (w1, w2) => [2 * w1, -2 * w2],
    range: [-3, 3],
    start: [0.02, -2],
    defaultLr: 0.1,
    optima: [],
  },
  {
    id: "himmelblau",
    title: "Himmelblau",
    titleZh: "Himmelblau 多极值函数",
    description:
      "f(w1, w2) = (w1² + w2 − 11)² + (w1 + w2² − 7)²。它有四个等高的局部极小值，最终收敛到哪一个取决于初始位置。",
    f: (w1, w2) =>
      (w1 * w1 + w2 - 11) ** 2 + (w1 + w2 * w2 - 7) ** 2,
    grad: (w1, w2) => [
      4 * w1 * (w1 * w1 + w2 - 11) + 2 * (w1 + w2 * w2 - 7),
      2 * (w1 * w1 + w2 - 11) + 4 * w2 * (w1 + w2 * w2 - 7),
    ],
    range: [-5, 5],
    start: [-2.5, 2.5],
    defaultLr: 0.001,
    optima: [
      [3, 2],
      [-2.805118, 3.131312],
      [-3.77931, -3.283186],
      [3.584428, -1.848126],
    ],
  },
];

export function getSurface(id: string): LossSurface {
  return SURFACES.find((s) => s.id === id) ?? SURFACES[0];
}

/** Central-difference gradient, used to verify analytic gradients. */
export function numericalGrad(
  f: (w1: number, w2: number) => number,
  w1: number,
  w2: number,
  eps = 1e-6
): [number, number] {
  return [
    (f(w1 + eps, w2) - f(w1 - eps, w2)) / (2 * eps),
    (f(w1, w2 + eps) - f(w1, w2 - eps)) / (2 * eps),
  ];
}

export interface GDStep {
  iter: number;
  w1: number;
  w2: number;
  loss: number;
  gradNorm: number;
}

export interface GDResult {
  steps: GDStep[];
  diverged: boolean;
}

const DIVERGE_LIMIT = 1e9;

/** Run gradient descent on a loss surface, recording every step. */
export function runGradientDescent(
  surface: LossSurface,
  start: [number, number],
  lr: number,
  numSteps: number
): GDResult {
  let w1 = start[0];
  let w2 = start[1];
  const steps: GDStep[] = [];
  let diverged = false;

  for (let iter = 0; iter <= numSteps; iter++) {
    const loss = surface.f(w1, w2);
    const [g1, g2] = surface.grad(w1, w2);
    const gradNorm = Math.hypot(g1, g2);

    if (!Number.isFinite(loss) || !Number.isFinite(gradNorm) || Math.abs(loss) > DIVERGE_LIMIT) {
      diverged = true;
      break;
    }
    steps.push({ iter, w1, w2, loss, gradNorm });
    if (gradNorm < 1e-10) break;

    w1 = w1 - lr * g1;
    w2 = w2 - lr * g2;
  }

  return { steps, diverged };
}

/* ---------------- Univariate linear regression ---------------- */

export interface RegressionStep {
  iter: number;
  slope: number;
  intercept: number;
  mse: number;
}

export interface RegressionFit {
  slope: number;
  intercept: number;
  mse: number;
  history: RegressionStep[];
}

export function mseOf(
  points: Point2D[],
  slope: number,
  intercept: number
): number {
  if (points.length === 0) return 0;
  let sum = 0;
  for (const p of points) {
    const r = slope * p.x + intercept - p.y;
    sum += r * r;
  }
  return sum / points.length;
}

/** Closed-form ordinary least squares for y = slope*x + intercept. */
export function fitLinearOLS(points: Point2D[]): { slope: number; intercept: number; mse: number } {
  const n = points.length;
  if (n === 0) return { slope: 0, intercept: 0, mse: 0 };
  let sx = 0, sy = 0, sxx = 0, sxy = 0;
  for (const p of points) {
    sx += p.x;
    sy += p.y;
    sxx += p.x * p.x;
    sxy += p.x * p.y;
  }
  const denom = n * sxx - sx * sx;
  const slope = denom === 0 ? 0 : (n * sxy - sx * sy) / denom;
  const intercept = (sy - slope * sx) / n;
  return { slope, intercept, mse: mseOf(points, slope, intercept) };
}

/** Gradient descent for y = slope*x + intercept, starting from (0, 0). */
export function fitLinearGD(
  points: Point2D[],
  lr: number,
  numSteps: number,
  init: { slope: number; intercept: number } = { slope: 0, intercept: 0 }
): RegressionFit {
  const n = points.length;
  let slope = init.slope;
  let intercept = init.intercept;
  const history: RegressionStep[] = [];

  for (let iter = 0; iter <= numSteps; iter++) {
    let gSlope = 0;
    let gIntercept = 0;
    for (const p of points) {
      const err = slope * p.x + intercept - p.y;
      gSlope += (2 / n) * err * p.x;
      gIntercept += (2 / n) * err;
    }
    const mse = mseOf(points, slope, intercept);
    history.push({ iter, slope, intercept, mse });
    if (!Number.isFinite(mse) || Math.abs(mse) > DIVERGE_LIMIT) break;
    slope -= lr * gSlope;
    intercept -= lr * gIntercept;
  }

  return {
    slope,
    intercept,
    mse: mseOf(points, slope, intercept),
    history,
  };
}
