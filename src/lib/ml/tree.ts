/** Decision-tree splitting metrics for the split lab. */

export interface SplitSample {
  x: number;
  label: 0 | 1;
}

export function gini(labels: number[]): number {
  if (labels.length === 0) return 0;
  const n = labels.length;
  const classes = new Map<number, number>();
  for (const l of labels) classes.set(l, (classes.get(l) ?? 0) + 1);
  let s = 0;
  for (const c of classes.values()) s += (c / n) ** 2;
  return 1 - s;
}

export function entropy(labels: number[]): number {
  if (labels.length === 0) return 0;
  const n = labels.length;
  const classes = new Map<number, number>();
  for (const l of labels) classes.set(l, (classes.get(l) ?? 0) + 1);
  let h = 0;
  for (const c of classes.values()) {
    const p = c / n;
    h -= p * Math.log2(p);
  }
  return h;
}

export interface SplitResult {
  left: SplitSample[];
  right: SplitSample[];
  leftLabels: number[];
  rightLabels: number[];
  leftShare: number;
  rightShare: number;
  leftGini: number;
  rightGini: number;
  weightedGini: number;
  gain: number;
  leftEntropy: number;
  rightEntropy: number;
  weightedEntropy: number;
  entropyGain: number;
}

/** Split samples at threshold t (x <= t goes left). */
export function splitAt(samples: SplitSample[], t: number, criterion: "gini" | "entropy"): SplitResult {
  const left = samples.filter((s) => s.x <= t);
  const right = samples.filter((s) => s.x > t);
  const leftLabels = left.map((s) => s.label);
  const rightLabels = right.map((s) => s.label);
  const n = samples.length || 1;
  const leftShare = left.length / n;
  const rightShare = right.length / n;
  const parentLabels = samples.map((s) => s.label);

  if (criterion === "gini") {
    const parent = gini(parentLabels);
    const lg = gini(leftLabels);
    const rg = gini(rightLabels);
    const weighted = leftShare * lg + rightShare * rg;
    return {
      left, right, leftLabels, rightLabels, leftShare, rightShare,
      leftGini: lg, rightGini: rg, weightedGini: weighted, gain: parent - weighted,
      leftEntropy: entropy(leftLabels), rightEntropy: entropy(rightLabels),
      weightedEntropy: leftShare * entropy(leftLabels) + rightShare * entropy(rightLabels),
      entropyGain: 0,
    };
  }
  const parent = entropy(parentLabels);
  const le = entropy(leftLabels);
  const re = entropy(rightLabels);
  const weighted = leftShare * le + rightShare * re;
  return {
    left, right, leftLabels, rightLabels, leftShare, rightShare,
    leftGini: gini(leftLabels), rightGini: gini(rightLabels),
    weightedGini: 0, gain: 0,
    leftEntropy: le, rightEntropy: re, weightedEntropy: weighted,
    entropyGain: parent - weighted,
  };
}

/** Sweep candidate thresholds and return gain curve + best split. */
export function sweepSplits(
  samples: SplitSample[],
  criterion: "gini" | "entropy"
): { curve: { t: number; gain: number }[]; best: { t: number; gain: number } | null } {
  const sorted = [...samples].sort((a, b) => a.x - b.x);
  const xs = sorted.map((s) => s.x);
  const uniq = [...new Set(xs)];
  const candidates: number[] = [];
  for (let i = 0; i < uniq.length - 1; i++) candidates.push((uniq[i] + uniq[i + 1]) / 2);
  const curve = candidates.map((t) => {
    const r = splitAt(samples, t, criterion);
    return { t, gain: criterion === "gini" ? r.gain : r.entropyGain };
  });
  let best: { t: number; gain: number } | null = null;
  for (const c of curve) if (!best || c.gain > best.gain) best = c;
  return { curve, best };
}
