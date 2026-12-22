/** Polynomial least-squares fitting for the overfitting playground. */

import type { Mat, Vec } from "@/lib/ml/linalg";

/** Solve Ax = b by Gaussian elimination with partial pivoting. */
export function solveLinear(aIn: Mat, bIn: Vec): Vec {
  const n = bIn.length;
  const a = aIn.map((row, i) => [...row, bIn[i]]);
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(a[r][col]) > Math.abs(a[piv][col])) piv = r;
    [a[col], a[piv]] = [a[piv], a[col]];
    const d = a[col][col] || 1e-12;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = a[r][col] / d;
      if (f === 0) continue;
      for (let c = col; c <= n; c++) a[r][c] -= f * a[col][c];
    }
  }
  return a.map((row, i) => row[n] / (row[i] || 1e-12));
}

/** Ridge-regularized polynomial fit of given degree on x in [-1, 1].
 *  Uses the (shifted) Legendre basis instead of monomials: the Legendre
 *  polynomials are near-orthogonal on [-1,1], so the normal equations stay
 *  well-conditioned even at high degrees, unlike a Vandermonde basis. */
function legendre(k: number, x: number): number {
  if (k === 0) return 1;
  if (k === 1) return x;
  let p0 = 1;
  let p1 = x;
  for (let i = 2; i <= k; i++) {
    const p2 = ((2 * i - 1) * x * p1 - (i - 1) * p0) / i;
    p0 = p1;
    p1 = p2;
  }
  return p1;
}

export function fitPolynomial(
  xs: number[],
  ys: number[],
  degree: number,
  lambda = 1e-8
): (x: number) => number {
  const p = degree + 1;
  const basis = xs.map((x) => Array.from({ length: p }, (_, k) => legendre(k, x)));
  const A: Mat = Array.from({ length: p }, (_, i) =>
    Array.from({ length: p }, (_, j) => {
      let s = 0;
      for (let k = 0; k < xs.length; k++) s += basis[k][i] * basis[k][j];
      return s + (i === j ? lambda : 0);
    })
  );
  const b: Vec = Array.from({ length: p }, (_, i) => {
    let s = 0;
    for (let k = 0; k < xs.length; k++) s += basis[k][i] * ys[k];
    return s;
  });
  const w = solveLinear(A, b);
  return (x: number) => {
    let y = 0;
    for (let i = 0; i < p; i++) y += w[i] * legendre(i, x);
    return y;
  };
}

export function mse(f: (x: number) => number, xs: number[], ys: number[]): number {
  if (xs.length === 0) return 0;
  let s = 0;
  for (let i = 0; i < xs.length; i++) s += (f(xs[i]) - ys[i]) ** 2;
  return s / xs.length;
}

export interface OverfitDataset {
  trainX: number[];
  trainY: number[];
  testX: number[];
  testY: number[];
}

/** True function: gentle smooth curve; noise is seeded for reproducibility. */
export function generateOverfitData(n: number, seed: number, noise = 0.5): OverfitDataset {
  // deterministic PRNG
  let a = (seed * 2654435761) >>> 0;
  const rand = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const gauss = () => {
    const u1 = Math.max(rand(), 1e-12);
    const u2 = rand();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  };
  const f = (x: number) => 0.8 * Math.sin(1.8 * x) + 0.4 * x;

  const trainX: number[] = [];
  const trainY: number[] = [];
  for (let i = 0; i < n; i++) {
    const x = -1 + (2 * (i + 0.5)) / n + (rand() - 0.5) * (0.6 / n);
    trainX.push(x);
    trainY.push(f(x) + gauss() * noise);
  }
  const testX: number[] = [];
  const testY: number[] = [];
  for (let i = 0; i < 120; i++) {
    const x = -1 + (2 * (i + 0.5)) / 120;
    testX.push(x);
    testY.push(f(x) + gauss() * noise);
  }
  return { trainX, trainY, testX, testY };
}
