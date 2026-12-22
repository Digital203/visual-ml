import { gaussian, mulberry32 } from "@/lib/ml/linalg";

export interface DatasetPoint {
  x: number;
  y: number;
  label: 0 | 1;
}

export type DatasetId = "spiral" | "moons" | "circles" | "xor" | "gaussian";

export interface DatasetSpec {
  id: DatasetId;
  title: string;
  description: string;
}

export const DATASETS: DatasetSpec[] = [
  {
    id: "gaussian",
    title: "Gaussian clusters",
    description: "Two linearly separable blobs — a good warm-up.",
  },
  {
    id: "xor",
    title: "XOR",
    description: "Classic non-linear problem: no single line can separate it.",
  },
  {
    id: "circles",
    title: "Circles",
    description: "Concentric rings — needs a curved decision boundary.",
  },
  {
    id: "moons",
    title: "Two moons",
    description: "Interleaving crescents — non-linear and imbalanced.",
  },
  {
    id: "spiral",
    title: "Spiral",
    description: "Two interleaved spirals — a hard stress test for a small MLP.",
  },
];

export function generateDataset(
  id: DatasetId,
  nPerClass = 150,
  noise = 0.12,
  seed = 42
): DatasetPoint[] {
  const rand = mulberry32(seed);
  const pts: DatasetPoint[] = [];

  switch (id) {
    case "gaussian": {
      for (let i = 0; i < nPerClass; i++) {
        pts.push({
          x: gaussian(rand, -1.5, 0.5),
          y: gaussian(rand, -1.0, 0.5),
          label: 0,
        });
        pts.push({
          x: gaussian(rand, 1.5, 0.5),
          y: gaussian(rand, 1.0, 0.5),
          label: 1,
        });
      }
      break;
    }
    case "xor": {
      // Four clusters at (±1, ±1). Class 0 occupies opposite corners
      // (bottom-left & top-right); class 1 the other diagonal.
      for (let i = 0; i < nPerClass; i++) {
        pts.push({ x: gaussian(rand, -1, 0.35), y: gaussian(rand, -1, 0.35), label: 0 });
        pts.push({ x: gaussian(rand, 1, 0.35), y: gaussian(rand, 1, 0.35), label: 0 });
        pts.push({ x: gaussian(rand, -1, 0.35), y: gaussian(rand, 1, 0.35), label: 1 });
        pts.push({ x: gaussian(rand, 1, 0.35), y: gaussian(rand, -1, 0.35), label: 1 });
      }
      break;
    }
    case "circles": {
      for (let i = 0; i < nPerClass; i++) {
        const a0 = rand() * Math.PI * 2;
        const r0 = 0.5 + (rand() - 0.5) * noise * 2;
        pts.push({ x: r0 * Math.cos(a0), y: r0 * Math.sin(a0), label: 0 });
        const a1 = rand() * Math.PI * 2;
        const r1 = 2.0 + (rand() - 0.5) * noise * 2;
        pts.push({ x: r1 * Math.cos(a1), y: r1 * Math.sin(a1), label: 1 });
      }
      break;
    }
    case "moons": {
      for (let i = 0; i < nPerClass; i++) {
        const t0 = Math.PI * rand();
        pts.push({
          x: Math.cos(t0) + gaussian(rand, 0, noise),
          y: Math.sin(t0) + gaussian(rand, 0, noise),
          label: 0,
        });
        const t1 = Math.PI * rand() + Math.PI;
        pts.push({
          x: Math.cos(t1) + 0.5 + gaussian(rand, 0, noise),
          y: Math.sin(t1) + 0.5 + gaussian(rand, 0, noise),
          label: 1,
        });
      }
      break;
    }
    case "spiral": {
      for (let c = 0; c < 2; c++) {
        for (let i = 0; i < nPerClass; i++) {
          const r = (i / nPerClass) * 2.4 + 0.15;
          const theta = 2 * Math.PI * (i / nPerClass) + c * Math.PI;
          pts.push({
            x: r * Math.cos(theta) + gaussian(rand, 0, noise * 0.5),
            y: r * Math.sin(theta) + gaussian(rand, 0, noise * 0.5),
            label: c as 0 | 1,
          });
        }
      }
      break;
    }
  }
  return pts;
}
