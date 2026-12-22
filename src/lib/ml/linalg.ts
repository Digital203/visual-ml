/** Minimal linear algebra utilities used by interactive experiments. */

export type Vec = number[];
export type Mat = number[][];

export function zeros(rows: number, cols: number): Mat {
  return Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
}

export function matMul(a: Mat, b: Mat): Mat {
  const n = a.length;
  const k = a[0]?.length ?? 0;
  const m = b[0]?.length ?? 0;
  const out = zeros(n, m);
  for (let i = 0; i < n; i++) {
    for (let t = 0; t < k; t++) {
      const ait = a[i][t];
      for (let j = 0; j < m; j++) {
        out[i][j] += ait * b[t][j];
      }
    }
  }
  return out;
}

export function transpose(a: Mat): Mat {
  const n = a.length;
  const m = a[0]?.length ?? 0;
  const out = zeros(m, n);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < m; j++) out[j][i] = a[i][j];
  }
  return out;
}

export function dot(a: Vec, b: Vec): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

export function softmaxRow(scores: number[]): number[] {
  const max = Math.max(...scores);
  const exps = scores.map((s) => Math.exp(s - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
}

export function softmaxMatrix(m: Mat): Mat {
  return m.map(softmaxRow);
}

export function sigmoid(x: number): number {
  if (x >= 0) return 1 / (1 + Math.exp(-x));
  const e = Math.exp(x);
  return e / (1 + e);
}

export function relu(x: number): number {
  return x > 0 ? x : 0;
}

export function tanh(x: number): number {
  return Math.tanh(x);
}

export function mean(arr: number[]): number {
  if (arr.length === 0) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

export function std(arr: number[]): number {
  if (arr.length === 0) return 0;
  const m = mean(arr);
  return Math.sqrt(arr.reduce((a, b) => a + (b - m) ** 2, 0) / arr.length);
}

/** Deterministic PRNG so experiments are reproducible. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Box-Muller gaussian sampling from a uniform generator. */
export function gaussian(rand: () => number, mean = 0, sd = 1): number {
  const u1 = Math.max(rand(), 1e-12);
  const u2 = rand();
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return mean + sd * z;
}

/** Compute per-column standardization parameters. */
export function fitStandardizer(data: number[][]): {
  mean: number[];
  std: number[];
} {
  const d = data[0]?.length ?? 0;
  const meanV = new Array<number>(d).fill(0);
  const stdV = new Array<number>(d).fill(0);
  for (let j = 0; j < d; j++) {
    const col = data.map((row) => row[j]);
    meanV[j] = mean(col);
    stdV[j] = std(col) || 1;
  }
  return { mean: meanV, std: stdV };
}

export function applyStandardizer(
  data: number[][],
  params: { mean: number[]; std: number[] }
): number[][] {
  return data.map((row) =>
    row.map((v, j) => (v - params.mean[j]) / params.std[j])
  );
}
