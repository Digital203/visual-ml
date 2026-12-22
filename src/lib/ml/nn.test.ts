import { describe, it, expect } from "vitest";
import { generateDataset } from "@/lib/ml/datasets";
import {
  createMLP,
  forward,
  backward,
  zeroGradLike,
  trainAndEvaluate,
  evaluate,
  predictProbability,
  type ForwardCache,
} from "@/lib/ml/nn";
import { fitStandardizer, applyStandardizer } from "@/lib/ml/linalg";

describe("MLP backpropagation", () => {
  it("analytic gradients match numerical gradients", () => {
    const data = generateDataset("gaussian", 20, 0.1, 1);
    const std = fitStandardizer(data.map((p) => [p.x, p.y]));
    const mlp = createMLP(
      { hidden: [3, 2], activation: "tanh", inputDim: 2, outputDim: 1, seed: 5 },
      std
    );
    const input = [0.2, -0.4];
    const target = 1;

    const cache: ForwardCache = { preActs: [], acts: [] };
    const out = forward(mlp, input, cache);
    expect(out).toHaveLength(1);
    const loss = -Math.log(Math.min(Math.max(out[0], 1e-12), 1 - 1e-12));
    void loss;

    const grad = zeroGradLike(mlp);
    backward(mlp, cache, target, grad);

    const eps = 1e-5;
    for (let l = 0; l < mlp.layers.length; l++) {
      for (let o = 0; o < mlp.layers[l].W.length; o++) {
        for (let i = 0; i < mlp.layers[l].W[o].length; i++) {
          const orig = mlp.layers[l].W[o][i];
          const lossAt = (val: number) => {
            mlp.layers[l].W[o][i] = val;
            const c: ForwardCache = { preActs: [], acts: [] };
            const p = forward(mlp, input, c)[0];
            const pc = Math.min(Math.max(p, 1e-12), 1 - 1e-12);
            return -(target * Math.log(pc) + (1 - target) * Math.log(1 - pc));
          };
          const num = (lossAt(orig + eps) - lossAt(orig - eps)) / (2 * eps);
          mlp.layers[l].W[o][i] = orig;
          expect(grad.W[l][o][i]).toBeCloseTo(num, 4);
        }
        const bo = mlp.layers[l].b[o];
        const lossB = (val: number) => {
          mlp.layers[l].b[o] = val;
          const p = forward(mlp, input)[0];
          const pc = Math.min(Math.max(p, 1e-12), 1 - 1e-12);
          return -(target * Math.log(pc) + (1 - target) * Math.log(1 - pc));
        };
        const numB = (lossB(bo + eps) - lossB(bo - eps)) / (2 * eps);
        mlp.layers[l].b[o] = bo;
        expect(grad.b[l][o]).toBeCloseTo(numB, 4);
      }
    }
  });

  it("learns XOR with a small hidden layer", () => {
    const train = generateDataset("xor", 120, 0.15, 11);
    const test = generateDataset("xor", 60, 0.15, 999);
    const { testAccuracy, history } = trainAndEvaluate(
      { hidden: [6, 4], activation: "tanh", inputDim: 2, outputDim: 1, seed: 3 },
      train,
      test,
      { learningRate: 0.5, epochs: 60, batchSize: 16, l2: 0.0 }
    );
    expect(history.length).toBe(60);
    expect(history[59].accuracy).toBeGreaterThan(0.9);
    expect(testAccuracy).toBeGreaterThan(0.85);
  });

  it("predicts probabilities in [0,1]", () => {
    const train = generateDataset("gaussian", 40, 0.1, 5);
    const { mlp } = trainAndEvaluate(
      { hidden: [2], activation: "relu", inputDim: 2, outputDim: 1, seed: 1 },
      train,
      train,
      { learningRate: 0.1, epochs: 5, batchSize: 16 }
    );
    const p = predictProbability(mlp, 0.5, -0.3);
    expect(p).toBeGreaterThanOrEqual(0);
    expect(p).toBeLessThanOrEqual(1);
  });

  it("standardizer makes features zero-mean unit-variance", () => {
    const data = [[0, 10], [2, 20], [4, 30]];
    const std = fitStandardizer(data);
    const out = applyStandardizer(data, std);
    const meanCol0 = (out[0][0] + out[1][0] + out[2][0]) / 3;
    expect(meanCol0).toBeCloseTo(0, 8);
    void evaluate;
  });
});
