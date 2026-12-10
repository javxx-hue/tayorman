// The maths behind the "Sun’iy intellekt asoslari" missions: a perceptron, pooling, least squares, k-NN and
// fuzzy sets. The missions take their right answers from here, never typed in by hand.

// Decimal sums drift (0.1 + 0.2); the missions use at most three decimals
export const round = (x: number): number => Math.round(x * 1000) / 1000;

// ---------------------------------------------------------------- perceptron
export const neuronSum = (x: number[], w: number[], b: number): number => round(x.reduce((s, xi, i) => s + xi * w[i], b));
export const stepFn = (z: number): number => (z > 0 ? 1 : 0);
// wᵢ ← wᵢ + η·e·xᵢ, b ← b + η·e
export const learn = (w: number[], b: number, x: number[], e: number, eta: number) => ({
  w: w.map((wi, i) => round(wi + eta * e * x[i])),
  b: round(b + eta * e),
});

// ---------------------------------------------------------------- 2×2 pooling, stride 2
const blocks = (m: number[][]): number[][][] =>
  Array.from({ length: m.length / 2 }, (_, r) =>
    Array.from({ length: m[0].length / 2 }, (_, c) => [m[2 * r][2 * c], m[2 * r][2 * c + 1], m[2 * r + 1][2 * c], m[2 * r + 1][2 * c + 1]])
  );
export const maxPool = (m: number[][]): number[][] => blocks(m).map((row) => row.map((b) => Math.max(...b)));
export const avgPool = (m: number[][]): number[][] => blocks(m).map((row) => row.map((b) => round(b.reduce((s, v) => s + v, 0) / 4)));

// ---------------------------------------------------------------- least squares: y = ax + b
export function leastSquares(x: number[], y: number[]) {
  const n = x.length;
  const sx = x.reduce((s, v) => s + v, 0);
  const sy = y.reduce((s, v) => s + v, 0);
  const sxy = x.reduce((s, v, i) => s + v * y[i], 0);
  const sxx = x.reduce((s, v) => s + v * v, 0);
  const a = round((n * sxy - sx * sy) / (n * sxx - sx * sx));
  return { sx, sy, sxy, sxx, a, b: round((sy - a * sx) / n) };
}

// ---------------------------------------------------------------- k nearest neighbours
export type Point = [number, number];
// squared Euclidean distance: enough to compare, and stays whole
export const dist2 = (p: Point, q: Point): number => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
export const nearest = <T extends { at: Point }>(points: T[], p: Point, k: number): T[] =>
  [...points].sort((a, b) => dist2(a.at, p) - dist2(b.at, p)).slice(0, k);
export function knn<T extends { at: Point; cls: string }>(points: T[], p: Point, k: number): string {
  const votes = nearest(points, p, k).reduce<Record<string, number>>((v, n) => ({ ...v, [n.cls]: (v[n.cls] ?? 0) + 1 }), {});
  return Object.entries(votes).sort((a, b) => b[1] - a[1])[0][0];
}

// ---------------------------------------------------------------- fuzzy sets (membership degrees μ)
export const fuzzyUnion = (a: number[], b: number[]): number[] => a.map((v, i) => Math.max(v, b[i]));
export const fuzzyIntersection = (a: number[], b: number[]): number[] => a.map((v, i) => Math.min(v, b[i]));
export const fuzzyComplement = (a: number[]): number[] => a.map((v) => round(1 - v));
