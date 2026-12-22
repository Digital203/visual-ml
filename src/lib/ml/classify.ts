/** Logistic regression primitives for the Sigmoid Lab experiment. */

import { sigmoid } from "@/lib/ml/linalg";

export interface ProbPoint {
  x: number;
  y: number;
  label: 0 | 1;
}

/** z given a decision line y = m·x + c in plot space.
 *  The class-1 region is ABOVE the line: z = (y - m·x - c) grows upward. */
export function marginAt(
  px: number,
  py: number,
  slope: number,
  intercept: number
): number {
  return py - (slope * px + intercept);
}

export function probAt(
  px: number,
  py: number,
  slope: number,
  intercept: number
): number {
  return sigmoid(marginAt(px, py, slope, intercept));
}

/** Binary cross entropy for a single prediction. */
export function bce(label: number, p: number): number {
  const pc = Math.min(Math.max(p, 1e-9), 1 - 1e-9);
  return -(label * Math.log(pc) + (1 - label) * Math.log(1 - pc));
}

export function totalBce(points: ProbPoint[], slope: number, intercept: number) {
  const per = points.map((pt) => ({
    point: pt,
    p: probAt(pt.x, pt.y, slope, intercept),
    loss: bce(pt.label, probAt(pt.x, pt.y, slope, intercept)),
  }));
  const mean = per.reduce((a, b) => a + b.loss, 0) / Math.max(per.length, 1);
  return { per, mean };
}

/** Accuracy at threshold 0.5. */export function accuracy(
  points: ProbPoint[],
  slope: number,
  intercept: number
): number {
  if (points.length === 0) return 0;
  let ok = 0;
  for (const pt of points) {
    const pred = probAt(pt.x, pt.y, slope, intercept) >= 0.5 ? 1 : 0;
    if (pred === pt.label) ok++;
  }
  return ok / points.length;
}
