import { describe, it, expect } from "vitest";
import { computeAttention, TOKEN_PRESETS } from "@/lib/ml/attention";

describe("attention", () => {
  it("produces attention weights that sum to 1 per query row", () => {
    const result = computeAttention(["The", "cat", "sat"], 8, 2, 42);
    expect(result.tokens).toHaveLength(3);
    expect(result.headsData).toHaveLength(2);
    for (const hd of result.headsData) {
      expect(hd.weights).toHaveLength(3);
      for (const row of hd.weights) {
        expect(row).toHaveLength(3);
        const sum = row.reduce((a, b) => a + b, 0);
        expect(sum).toBeCloseTo(1, 8);
        for (const w of row) {
          expect(w).toBeGreaterThanOrEqual(0);
          expect(w).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it("attention output equals weights times V", () => {
    const result = computeAttention(["a", "b", "c", "d"], 8, 3, 7);
    const hd = result.headsData[1];
    const n = hd.weights.length;
    const d = hd.V[0].length;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < d; j++) {
        let s = 0;
        for (let k = 0; k < n; k++) s += hd.weights[i][k] * hd.V[k][j];
        expect(hd.output[i][j]).toBeCloseTo(s, 8);
      }
    }
  });

  it("scales scores by 1/sqrt(d)", () => {
    const dim = 4;
    const result = computeAttention(["x", "y"], dim, 1, 3);
    const hd = result.headsData[0];
    const q = hd.Q[0];
    const k = hd.K[1];
    let dot = 0;
    for (let i = 0; i < dim; i++) dot += q[i] * k[i];
    expect(hd.scores[0][1]).toBeCloseTo(dot / Math.sqrt(dim), 8);
  });

  it("mean weights row-normalize across heads", () => {
    const result = computeAttention(["a", "b", "c"], 8, 4, 9);
    for (const row of result.meanWeights) {
      expect(row.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 8);
    }
  });

  it("presets are valid non-empty token lists", () => {
    for (const p of TOKEN_PRESETS) {
      expect(p.tokens.length).toBeGreaterThan(1);
      const r = computeAttention(p.tokens, 8, 2, 1);
      expect(r.headsData[0].weights).toHaveLength(p.tokens.length);
    }
  });
});
