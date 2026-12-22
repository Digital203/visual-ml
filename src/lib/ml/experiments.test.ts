import { describe, it, expect } from "vitest";
import { probAt, bce, totalBce, accuracy, marginAt, type ProbPoint } from "@/lib/ml/classify";
import { gini, entropy, splitAt, sweepSplits, type SplitSample } from "@/lib/ml/tree";
import {
  DEFAULT_EXAMPLE,
  DEFAULT_PARAMS,
  forwardSteps,
  backwardSteps,
  numericalGradW1,
  applyStep,
} from "@/lib/ml/backprop-steps";
import { knnQuery, knnPredict, type KnnPoint } from "@/lib/ml/knn";
import { pca2d, projectPC1, reconstruct1D } from "@/lib/ml/pca";
import { fitPolynomial, generateOverfitData, mse } from "@/lib/ml/overfit";

describe("classify (sigmoid & BCE)", () => {
  it("probAt follows the sign of the margin (class 1 above the line)", () => {
    expect(marginAt(0, 0, 1, 0)).toBe(0);
    expect(probAt(0, 1, 1, 0)).toBeGreaterThan(0.5); // above y=x
    expect(probAt(1, 0, 1, 0)).toBeLessThan(0.5); // below y=x
  });

  it("bce is 0 for perfect and large for confidently wrong", () => {
    expect(bce(1, 1)).toBeLessThan(1e-8);
    expect(bce(1, 0.001)).toBeGreaterThan(6);
  });

  it("accuracy improves when the line separates the data", () => {
    const pts: ProbPoint[] = [
      { x: 0, y: 0, label: 0 },
      { x: 1, y: 0, label: 0 },
      { x: 0, y: 2, label: 1 },
      { x: 1, y: 2, label: 1 },
    ];
    expect(accuracy(pts, 0, 1)).toBeCloseTo(1); // horizontal line y=1
    expect(accuracy(pts, 0, -5)).toBeLessThan(0.6);
  });

  it("totalBce returns per-point losses matching mean", () => {
    const pts: ProbPoint[] = [
      { x: 0, y: 2, label: 1 },
      { x: 1, y: 0, label: 0 },
    ];
    const r = totalBce(pts, 0, 1);
    expect(r.per.length).toBe(2);
    expect(r.mean).toBeCloseTo((r.per[0].loss + r.per[1].loss) / 2);
  });
});

describe("decision tree splits", () => {
  it("gini and entropy are 0 for pure nodes and max for balanced", () => {
    expect(gini([1, 1, 1])).toBeCloseTo(0);
    expect(gini([0, 1])).toBeCloseTo(0.5);
    expect(entropy([1, 1])).toBeCloseTo(0);
    expect(entropy([0, 1])).toBeCloseTo(1);
  });

  it("best split finds the true boundary", () => {
    const samples: SplitSample[] = [
      ...[0, 1, 2].map((x) => ({ x, label: 0 as 0 | 1 })),
      ...[5, 6, 7].map((x) => ({ x, label: 1 as 0 | 1 })),
    ];
    const { best } = sweepSplits(samples, "gini");
    expect(best).not.toBeNull();
    expect(best!.t).toBeGreaterThan(2);
    expect(best!.t).toBeLessThan(5);
    expect(best!.gain).toBeCloseTo(0.5); // parent gini 0.5 → 0 weighted
  });

  it("pure split yields zero gain", () => {
    const samples: SplitSample[] = [
      { x: 0, label: 1 },
      { x: 1, label: 1 },
    ];
    const r = splitAt(samples, 0.5, "gini");
    expect(r.gain).toBeCloseTo(0);
  });
});

describe("backprop step-by-step", () => {
  it("analytic gradients match numerical gradients", () => {
    const f = forwardSteps(DEFAULT_PARAMS, DEFAULT_EXAMPLE);
    const b = backwardSteps(DEFAULT_PARAMS, DEFAULT_EXAMPLE, f);
    for (let j = 0; j < 2; j++) {
      for (let k = 0; k < 2; k++) {
        const analytic = b.hidden[j].gradW[k];
        const numeric = numericalGradW1(DEFAULT_PARAMS, DEFAULT_EXAMPLE, j, k);
        expect(analytic).toBeCloseTo(numeric, 5);
      }
    }
    // W2 gradients
    for (let k = 0; k < 2; k++) {
      const w2Plus = structuredClone(DEFAULT_PARAMS);
      w2Plus.w2[0][k] += 1e-5;
      const w2Minus = structuredClone(DEFAULT_PARAMS);
      w2Minus.w2[0][k] -= 1e-5;
      const num =
        (forwardSteps(w2Plus, DEFAULT_EXAMPLE).loss -
          forwardSteps(w2Minus, DEFAULT_EXAMPLE).loss) /
        2e-5;
      expect(b.gradW2[k]).toBeCloseTo(num, 5);
    }
  });

  it("one gradient step decreases the loss", () => {
    const f = forwardSteps(DEFAULT_PARAMS, DEFAULT_EXAMPLE);
    const b = backwardSteps(DEFAULT_PARAMS, DEFAULT_EXAMPLE, f);
    const p1 = applyStep(DEFAULT_PARAMS, b, 0.05);
    expect(forwardSteps(p1, DEFAULT_EXAMPLE).loss).toBeLessThan(f.loss);
  });
});

describe("knn", () => {
  const pts: KnnPoint[] = [
    { x: 0, y: 0, label: 0 },
    { x: 0.1, y: 0, label: 0 },
    { x: 5, y: 0, label: 1 },
    { x: 5.1, y: 0, label: 1 },
    { x: 5.2, y: 0, label: 1 },
  ];

  it("query near class-0 predicts 0 with correct neighbors", () => {
    const pred = knnPredict(pts, 0.05, 0, 3);
    expect(pred.label).toBe(0);
    expect(pred.votes1).toBe(1);
  });

  it("knnQuery returns ascending distances", () => {
    const n = knnQuery(pts, 0, 0, 4);
    for (let i = 1; i < n.length; i++) expect(n[i].dist).toBeGreaterThanOrEqual(n[i - 1].dist);
  });
});

describe("pca2d", () => {
  it("recovers the principal axis of correlated data", () => {
    const data = Array.from({ length: 400 }, (_, i) => {
      const t = (i - 200) / 50;
      // tiny perpendicular noise keeps the PC nearly horizontal
      return { x: t, y: 0.15 * t + (i % 3) * 0.002 };
    });
    const pca = pca2d(data);
    expect(pca.explained[0]).toBeGreaterThan(0.9);
    const angle = Math.abs(Math.atan2(pca.vectors[0][1], pca.vectors[0][0]));
    expect(angle).toBeLessThan(0.2); // nearly horizontal
    expect(pca.eigenvalues[0]).toBeGreaterThan(pca.eigenvalues[1]);
  });

  it("projection + reconstruction lies on the principal line", () => {
    const data = [
      { x: 1, y: 1 },
      { x: 2, y: 2.1 },
      { x: 3, y: 2.9 },
      { x: 4, y: 4.2 },
    ];
    const pca = pca2d(data);
    const proj = projectPC1(data, pca);
    const rec = reconstruct1D(proj, pca);
    for (let i = 0; i < data.length; i++) {
      const d = Math.hypot(rec[i].x - data[i].x, rec[i].y - data[i].y);
      expect(d).toBeLessThan(0.15);
    }
  });
});

describe("overfitting playground", () => {
  it("high degree fits training data better but generalizes worse", () => {
    const ds = generateOverfitData(12, 7, 0.5);
    const low = fitPolynomial(ds.trainX, ds.trainY, 1);
    const high = fitPolynomial(ds.trainX, ds.trainY, 10);
    expect(mse(high, ds.trainX, ds.trainY)).toBeLessThan(mse(low, ds.trainX, ds.trainY));
    expect(mse(high, ds.testX, ds.testY)).toBeGreaterThan(mse(low, ds.testX, ds.testY));
  });

  it("more data closes the generalization gap for high degree", () => {
    const few = generateOverfitData(12, 7, 0.5);
    const many = generateOverfitData(80, 7, 0.5);
    const fitFew = fitPolynomial(few.trainX, few.trainY, 10);
    const fitMany = fitPolynomial(many.trainX, many.trainY, 10);
    expect(mse(fitMany, many.testX, many.testY)).toBeLessThan(
      mse(fitFew, many.testX, many.testY)
    );
  });
});
