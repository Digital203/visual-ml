/** k-nearest neighbors for the KNN neighborhood lab. */

export interface KnnPoint {
  x: number;
  y: number;
  label: 0 | 1;
}

export interface Neighbor {
  point: KnnPoint;
  dist: number;
}

export function knnQuery(points: KnnPoint[], qx: number, qy: number, k: number): Neighbor[] {
  const ds = points.map((p) => ({
    point: p,
    dist: Math.hypot(p.x - qx, p.y - qy),
  }));
  ds.sort((a, b) => a.dist - b.dist);
  return ds.slice(0, Math.min(k, ds.length));
}

export function knnPredict(
  points: KnnPoint[],
  qx: number,
  qy: number,
  k: number
): { label: 0 | 1; votes1: number; radius: number } {
  const neighbors = knnQuery(points, qx, qy, k);
  const votes1 = neighbors.filter((n) => n.point.label === 1).length;
  const label: 0 | 1 = votes1 * 2 > neighbors.length ? 1 : 0;
  const radius = neighbors.length > 0 ? neighbors[neighbors.length - 1].dist : 0;
  return { label, votes1, radius };
}
