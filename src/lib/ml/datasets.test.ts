import { describe, it, expect } from "vitest";
import { generateDataset, DATASETS } from "@/lib/ml/datasets";
import { trainAndEvaluate } from "@/lib/ml/nn";

describe("dataset sanity", () => {
  it("every dataset has both classes with enough samples", () => {
    for (const d of DATASETS) {
      const pts = generateDataset(d.id, 50, 0.15, 42);
      const c0 = pts.filter((p) => p.label === 0);
      const c1 = pts.filter((p) => p.label === 1);
      expect(c0.length).toBeGreaterThan(20);
      expect(c1.length).toBeGreaterThan(20);
    }
  });

  it("xor is not linearly separable", () => {
    // Linear (no hidden layer) model should perform near chance on XOR,
    // while an MLP should solve it.
    const train = generateDataset("xor", 120, 0.15, 11);
    const test = generateDataset("xor", 60, 0.15, 999);
    const linear = trainAndEvaluate(
      { hidden: [], activation: "tanh", inputDim: 2, outputDim: 1, seed: 3 },
      train,
      test,
      { learningRate: 0.5, epochs: 80, batchSize: 16 }
    );
    const mlp = trainAndEvaluate(
      { hidden: [6, 4], activation: "tanh", inputDim: 2, outputDim: 1, seed: 3 },
      train,
      test,
      { learningRate: 0.5, epochs: 100, batchSize: 16 }
    );
    expect(linear.testAccuracy).toBeLessThan(0.75);
    expect(mlp.testAccuracy).toBeGreaterThan(0.9);
  });
});
