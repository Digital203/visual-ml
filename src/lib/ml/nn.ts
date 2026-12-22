import {
  applyStandardizer,
  fitStandardizer,
  mulberry32,
  gaussian,
  sigmoid,
  tanh,
  relu,
  softmaxRow,
} from "@/lib/ml/linalg";
import type { DatasetPoint } from "@/lib/ml/datasets";

export type ActivationName = "relu" | "tanh" | "sigmoid" | "linear";

export interface Activation {
  name: ActivationName;
  f: (x: number) => number;
  df: (x: number, y: number) => number; // derivative given pre-activation and activation output
}

const ACTIVATIONS: Record<ActivationName, Activation> = {
  relu: {
    name: "relu",
    f: relu,
    df: (x) => (x > 0 ? 1 : 0),
  },
  tanh: {
    name: "tanh",
    f: tanh,
    df: (_x, y) => 1 - y * y,
  },
  sigmoid: {
    name: "sigmoid",
    f: sigmoid,
    df: (_x, y) => y * (1 - y),
  },
  linear: {
    name: "linear",
    f: (x) => x,
    df: () => 1,
  },
};

export function getActivation(name: ActivationName): Activation {
  return ACTIVATIONS[name];
}

export interface Layer {
  W: number[][]; // [out][in]
  b: number[];
}

export interface NetworkConfig {
  /** hidden layer widths, e.g. [4, 2] */
  hidden: number[];
  /** activation used in hidden layers */
  activation: ActivationName;
  /** number of input features (2 for 2D points) */
  inputDim: number;
  /** number of output classes (1 for binary) */
  outputDim: number;
  seed?: number;
}

export interface MLP {
  config: NetworkConfig;
  layers: Layer[];
  /** standardizer for raw inputs, fitted on the training set */
  standardizer: { mean: number[]; std: number[] };
}

function heInit(rand: () => number, fanIn: number, fanOut: number): number[][] {
  const scale = Math.sqrt(2 / fanIn);
  return Array.from({ length: fanOut }, () =>
    Array.from({ length: fanIn }, () => gaussian(rand, 0, scale))
  );
}

function xavierInit(rand: () => number, fanIn: number, fanOut: number): number[][] {
  const scale = Math.sqrt(2 / (fanIn + fanOut));
  return Array.from({ length: fanOut }, () =>
    Array.from({ length: fanIn }, () => gaussian(rand, 0, scale))
  );
}

export function createMLP(
  config: NetworkConfig,
  standardizer: { mean: number[]; std: number[] }
): MLP {
  const rand = mulberry32((config.seed ?? 1) + 1337);
  const dims = [config.inputDim, ...config.hidden, config.outputDim];
  const layers: Layer[] = [];
  for (let l = 0; l < dims.length - 1; l++) {
    const fanIn = dims[l];
    const fanOut = dims[l + 1];
    const isLast = l === dims.length - 2;
    const W =
      config.activation === "relu" && !isLast
        ? heInit(rand, fanIn, fanOut)
        : xavierInit(rand, fanIn, fanOut);
    const b = new Array<number>(fanOut).fill(0);
    layers.push({ W, b });
  }
  return { config, layers, standardizer };
}

export interface ForwardCache {
  preActs: number[][]; // per layer, pre-activation [out]
  acts: number[][]; // activations, acts[0] is input, acts[l+1] after layer l
}

export function forward(mlp: MLP, input: number[], cache?: ForwardCache): number[] {
  let h = input;
  const act = getActivation(mlp.config.activation);
  const acts: number[][] = [h];
  const preActs: number[][] = [];
  for (let l = 0; l < mlp.layers.length; l++) {
    const { W, b } = mlp.layers[l];
    const outDim = W.length;
    const inDim = h.length;
    const pre = new Array<number>(outDim).fill(0);
    for (let o = 0; o < outDim; o++) {
      let z = b[o];
      for (let i = 0; i < inDim; i++) z += W[o][i] * h[i];
      pre[o] = z;
    }
    preActs.push(pre);
    const isLast = l === mlp.layers.length - 1;
    if (isLast) {
      // binary output: sigmoid probability
      h = pre.map((z) => 1 / (1 + Math.exp(-z)));
    } else {
      h = pre.map((z) => act.f(z));
    }
    acts.push(h);
  }
  if (cache) {
    cache.preActs = preActs;
    cache.acts = acts;
  }
  return h;
}

export interface Gradient {
  W: number[][][];
  b: number[][];
}

export function zeroGradLike(mlp: MLP): Gradient {
  return {
    W: mlp.layers.map((l) => l.W.map((row) => row.map(() => 0))),
    b: mlp.layers.map((l) => l.b.map(() => 0)),
  };
}

/**
 * Backpropagation for one sample with binary cross-entropy loss.
 * dL/dz_out = p - y (sigmoid + BCE simplification).
 */
export function backward(
  mlp: MLP,
  cache: ForwardCache,
  target: number,
  grad: Gradient
): void {
  const act = getActivation(mlp.config.activation);
  const L = mlp.layers.length;
  const acts = cache.acts;
  const preActs = cache.preActs;
  let delta: number[] = new Array<number>(mlp.layers[L - 1].b.length).fill(0);
  const p = acts[L][0];
  delta[0] = p - target; // BCE + sigmoid: dL/dz = p − y

  for (let l = L - 1; l >= 0; l--) {
    const input = acts[l];
    const { W } = mlp.layers[l];
    // accumulate grads
    for (let o = 0; o < W.length; o++) {
      const d = delta[o];
      grad.b[l][o] += d;
      const row = grad.W[l][o];
      for (let i = 0; i < input.length; i++) {
        row[i] += d * input[i];
      }
    }
    if (l > 0) {
      const prevDim = acts[l].length;
      const prevDelta = new Array<number>(prevDim).fill(0);
      for (let i = 0; i < prevDim; i++) {
        let s = 0;
        for (let o = 0; o < W.length; o++) s += W[o][i] * delta[o];
        prevDelta[i] = s * act.df(preActs[l - 1][i], acts[l][i]);
      }
      delta = prevDelta;
    }
  }
}

export interface TrainHistoryPoint {
  epoch: number;
  loss: number;
  accuracy: number;
}

export interface TrainOptions {
  learningRate: number;
  epochs: number;
  batchSize: number;
  /** L2 weight decay coefficient */
  l2?: number;
  onEpoch?: (epoch: number, loss: number, accuracy: number) => void;
}

export interface TrainedModel {
  mlp: MLP;
  history: TrainHistoryPoint[];
  testLoss: number;
  testAccuracy: number;
}

function standardizePoint(
  p: DatasetPoint,
  std: { mean: number[]; std: number[] }
): [number, number] {
  return [
    (p.x - std.mean[0]) / std.std[0],
    (p.y - std.mean[1]) / std.std[1],
  ];
}

export function predictProbability(
  mlp: MLP,
  x: number,
  y: number
): number {
  const [sx, sy] = [
    (x - mlp.standardizer.mean[0]) / mlp.standardizer.std[0],
    (y - mlp.standardizer.mean[1]) / mlp.standardizer.std[1],
  ];
  const out = forward(mlp, [sx, sy]);
  return out[0];
}

export function evaluate(
  mlp: MLP,
  points: DatasetPoint[]
): { loss: number; accuracy: number } {
  let loss = 0;
  let correct = 0;
  for (const p of points) {
    const [sx, sy] = standardizePoint(p, mlp.standardizer);
    const prob = forward(mlp, [sx, sy])[0];
    const clamped = Math.min(Math.max(prob, 1e-7), 1 - 1e-7);
    loss += -(p.label * Math.log(clamped) + (1 - p.label) * Math.log(1 - clamped));
    if ((prob >= 0.5 ? 1 : 0) === p.label) correct++;
  }
  return {
    loss: loss / points.length,
    accuracy: correct / points.length,
  };
}

export function trainMLP(
  mlp: MLP,
  train: DatasetPoint[],
  options: TrainOptions
): { history: TrainHistoryPoint[] } {
  const { batchSize, epochs, learningRate, l2 = 0 } = options;
  const rand = mulberry32(mlp.config.seed ?? 7);
  const history: TrainHistoryPoint[] = [];
  const cache: ForwardCache = { preActs: [], acts: [] };

  const order = train.map((_, i) => i);

  for (let epoch = 0; epoch < epochs; epoch++) {
    // shuffle
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    for (let start = 0; start < order.length; start += batchSize) {
      const end = Math.min(start + batchSize, order.length);
      const grad = zeroGradLike(mlp);
      for (let k = start; k < end; k++) {
        const p = train[order[k]];
        const [sx, sy] = standardizePoint(p, mlp.standardizer);
        forward(mlp, [sx, sy], cache);
        backward(mlp, cache, p.label, grad);
      }
      const bs = end - start;
      for (let l = 0; l < mlp.layers.length; l++) {
        for (let o = 0; o < mlp.layers[l].W.length; o++) {
          mlp.layers[l].b[o] -= (learningRate / bs) * grad.b[l][o];
          for (let i = 0; i < mlp.layers[l].W[o].length; i++) {
            mlp.layers[l].W[o][i] -=
              (learningRate / bs) * grad.W[l][o][i] + learningRate * l2 * mlp.layers[l].W[o][i];
          }
        }
      }
    }
    const { loss, accuracy } = evaluate(mlp, train);
    history.push({ epoch: epoch + 1, loss, accuracy });
    options.onEpoch?.(epoch + 1, loss, accuracy);
  }
  return { history };
}

export function trainAndEvaluate(
  config: NetworkConfig,
  train: DatasetPoint[],
  test: DatasetPoint[],
  options: TrainOptions
): TrainedModel {
  const standardizer = fitStandardizer(
    train.map((p) => [p.x, p.y])
  );
  const mlp = createMLP(config, standardizer);
  const { history } = trainMLP(mlp, train, options);
  const { loss, accuracy } = evaluate(mlp, test);
  return { mlp, history, testLoss: loss, testAccuracy: accuracy };
}

export { standardizePoint, applyStandardizer, softmaxRow };
