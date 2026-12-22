/** 2D PCA via eigendecomposition of the covariance matrix (closed form). */

export interface PCA2D {
  mean: [number, number];
  eigenvalues: [number, number]; // descending
  /** Principal direction as [cosθ, sinθ]; index 0 = first PC. */
  vectors: [[number, number], [number, number]];
  explained: [number, number];
}

export function pca2d(data: { x: number; y: number }[]): PCA2D {
  const n = Math.max(data.length, 1);
  const mx = data.reduce((a, p) => a + p.x, 0) / n;
  const my = data.reduce((a, p) => a + p.y, 0) / n;
  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  for (const p of data) {
    const dx = p.x - mx;
    const dy = p.y - my;
    sxx += dx * dx;
    syy += dy * dy;
    sxy += dx * dy;
  }
  sxx /= n;
  syy /= n;
  sxy /= n;

  // 2x2 symmetric eigen decomposition
  const tr = sxx + syy;
  const det = sxx * syy - sxy * sxy;
  const disc = Math.sqrt(Math.max((tr * tr) / 4 - det, 0));
  const l1 = tr / 2 + disc;
  const l2 = tr / 2 - disc;

  const vecFor = (lambda: number): [number, number] => {
    if (Math.abs(sxy) > 1e-9) {
      const v: [number, number] = [lambda - syy, sxy];
      const len = Math.hypot(v[0], v[1]) || 1;
      return [v[0] / len, v[1] / len];
    }
    // diagonal covariance
    if (lambda === Math.max(sxx, syy)) return sxx >= syy ? [1, 0] : [0, 1];
    return sxx >= syy ? [0, 1] : [1, 0];
  };

  const v1 = vecFor(l1);
  const v2: [number, number] = [-v1[1], v1[0]];

  const total = Math.max(l1 + l2, 1e-12);
  return {
    mean: [mx, my],
    eigenvalues: [l1, l2],
    vectors: [v1, v2],
    explained: [l1 / total, l2 / total],
  };
}

/** Project data onto the first principal component (1D coordinates). */
export function projectPC1(data: { x: number; y: number }[], pca: PCA2D): number[] {
  const [ux, uy] = pca.vectors[0];
  return data.map((p) => (p.x - pca.mean[0]) * ux + (p.y - pca.mean[1]) * uy);
}

/** Reconstruct 2D points from the PC1 projection (points on the principal line). */
export function reconstruct1D(proj: number[], pca: PCA2D): { x: number; y: number }[] {
  const [ux, uy] = pca.vectors[0];
  return proj.map(
    (t) => ({ x: pca.mean[0] + t * ux, y: pca.mean[1] + t * uy })
  );
}
