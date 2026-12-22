import {
  matMul,
  transpose,
  softmaxRow,
  type Mat,
  mulberry32,
  gaussian,
} from "@/lib/ml/linalg";

export interface AttentionHeadResult {
  head: number;
  Q: Mat;
  K: Mat;
  V: Mat;
  /** raw scaled scores QKᵀ/√d */
  scores: Mat;
  /** softmax-normalized attention weights */
  weights: Mat;
  /** aggregated output = weights · V */
  output: Mat;
}

export interface AttentionResult {
  tokens: string[];
  dim: number;
  heads: number;
  /** embeddings fed into attention: [seq][dim] */
  embeddings: Mat;
  headsData: AttentionHeadResult[];
  /** averaged weights across heads */
  meanWeights: Mat;
}

export interface AttentionInput {
  tokens: string[];
  dim?: number;
  heads?: number;
  seed?: number;
  /** manual tokens override to force custom embeddings */
  temperature?: number;
}

/** Build deterministic per-token embeddings with positional signal. */
export function buildEmbeddings(
  tokens: string[],
  dim: number,
  seed = 42
): Mat {
  const rand = mulberry32(seed);
  const vocab: Record<string, number[]> = {};
  for (const tok of tokens) {
    if (!vocab[tok]) {
      const base = Array.from({ length: dim }, () => gaussian(rand, 0, 0.6));
      vocab[tok] = base;
    }
  }
  return tokens.map((tok, pos) => {
    // add a gentle positional encoding so identical tokens are not identical vectors
    const base = vocab[tok];
    return base.map((v, j) => {
      const angle = pos / Math.pow(10000, (2 * Math.floor(j / 2)) / dim);
      return v + (j % 2 === 0 ? Math.sin(angle) : Math.cos(angle)) * 0.25;
    });
  });
}

export function computeAttention(
  tokens: string[],
  dim = 8,
  heads = 2,
  seed = 42
): AttentionResult {
  const n = tokens.length;
  const embeddings = buildEmbeddings(tokens, dim, seed);
  const rand = mulberry32(seed + 99);

  const randMat = (rows: number, cols: number): Mat =>
    Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => gaussian(rand, 0, Math.sqrt(1 / dim)))
    );

  const headsData: AttentionHeadResult[] = [];
  const dk = dim; // per-head key dim = full dim here for clarity

  for (let h = 0; h < heads; h++) {
    const Wq = randMat(dim, dim);
    const Wk = randMat(dim, dim);
    const Wv = randMat(dim, dim);
    const Q = matMul(embeddings, Wq);
    const K = matMul(embeddings, Wk);
    const V = matMul(embeddings, Wv);

    const scores = matMul(Q, transpose(K)).map((row) =>
      row.map((s) => s / Math.sqrt(dk))
    );
    const weights = scores.map(softmaxRow);
    const output = matMul(weights, V);
    headsData.push({ head: h, Q, K, V, scores, weights, output });
  }

  const meanWeights: Mat = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => {
      let s = 0;
      for (const hd of headsData) s += hd.weights[i][j];
      return s / heads;
    })
  );

  return { tokens, dim, heads, embeddings, headsData, meanWeights };
}

/** Demo token sequences users can pick from. */
export const TOKEN_PRESETS: { label: string; tokens: string[] }[] = [
  {
    label: "The cat sat on the mat",
    tokens: ["The", "cat", "sat", "on", "the", "mat"],
  },
  {
    label: "Machine Learning is fun",
    tokens: ["Machine", "Learning", "is", "fun"],
  },
  {
    label: "Attention is all you need",
    tokens: ["Attention", "is", "all", "you", "need"],
  },
  {
    label: "Bank of a river",
    tokens: ["river", "bank", "money", "loan"],
  },
  {
    label: "Protein folds into shape",
    tokens: ["protein", "folds", "into", "shape"],
  },
];
