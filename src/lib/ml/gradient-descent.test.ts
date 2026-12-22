import { describe, it, expect } from "vitest";
import {
  SURFACES,
  numericalGrad,
  runGradientDescent,
  fitLinearOLS,
  fitLinearGD,
  mseOf,
} from "@/lib/ml/gradient-descent";

describe("loss surfaces", () => {
  it("analytic gradients match numerical gradients", () => {
    for (const s of SURFACES) {
      const probes: [number, number][] = [
        [0.3, -0.7],
        [-1.2, 0.8],
        [0.05, 0.04],
      ];
      for (const [w1, w2] of probes) {
        const [g1, g2] = s.grad(w1, w2);
        const [n1, n2] = numericalGrad(s.f, w1, w2);
        expect(g1).toBeCloseTo(n1, 4);
        expect(g2).toBeCloseTo(n2, 4);
      }
    }
  });

  it("gradient descent converges on quadratic bowl with suitable lr", () => {
    const surface = SURFACES.find((s) => s.id === "quadratic")!;
    const result = runGradientDescent(surface, surface.start, 0.1, 200);
    expect(result.diverged).toBe(false);
    const last = result.steps[result.steps.length - 1];
    expect(last.loss).toBeLessThan(1e-6);
    expect(Math.abs(last.w1)).toBeLessThan(1e-3);
    expect(Math.abs(last.w2)).toBeLessThan(1e-3);
  });

  it("loss decreases monotonically for small learning rate on quadratic", () => {
    const surface = SURFACES.find((s) => s.id === "quadratic")!;
    const result = runGradientDescent(surface, surface.start, 0.05, 50);
    for (let i = 1; i < result.steps.length; i++) {
      expect(result.steps[i].loss).toBeLessThanOrEqual(
        result.steps[i - 1].loss + 1e-12
      );
    }
  });

  it("diverges with too-large learning rate on quadratic", () => {
    const surface = SURFACES.find((s) => s.id === "quadratic")!;
    const result = runGradientDescent(surface, surface.start, 1.5, 100);
    // lr > 2/λmax -> diverges or ends with huge loss
    const last = result.steps[result.steps.length - 1];
    expect(result.diverged || last.loss > 1e6).toBe(true);
  });
});

describe("linear regression", () => {
  const points = [
    { x: 0, y: 1 },
    { x: 1, y: 3 },
    { x: 2, y: 5 },
    { x: 3, y: 7 },
    { x: 4, y: 9 },
  ];

  it("OLS recovers exact line y = 2x + 1", () => {
    const fit = fitLinearOLS(points);
    expect(fit.slope).toBeCloseTo(2, 6);
    expect(fit.intercept).toBeCloseTo(1, 6);
    expect(fit.mse).toBeCloseTo(0, 8);
  });

  it("gradient descent approaches the OLS solution", () => {
    const ols = fitLinearOLS(points);
    const gd = fitLinearGD(points, 0.02, 2000);
    expect(gd.slope).toBeCloseTo(ols.slope, 2);
    expect(gd.intercept).toBeCloseTo(ols.intercept, 2);
    expect(gd.mse).toBeLessThan(1e-3);
  });

  it("mseOf is zero on perfect predictions", () => {
    expect(mseOf(points, 2, 1)).toBeCloseTo(0, 10);
  });
});
