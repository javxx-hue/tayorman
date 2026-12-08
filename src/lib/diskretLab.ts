// The maths behind the "Diskret tuzilmalar" missions: counting, truth tables and small graphs.
// The missions take their right answers from here, never typed in by hand.

// ---------------------------------------------------------------- counting
export const factorial = (n: number): number => (n <= 1 ? 1 : n * factorial(n - 1));
// Aₙᵏ = n(n−1)…(n−k+1)
export const arrangements = (n: number, k: number): number => factorial(n) / factorial(n - k);
// Cₙᵏ
export const combinations = (n: number, k: number): number => arrangements(n, k) / factorial(k);
// Permutations of a word whose letters repeat: n! / (n₁!·n₂!·…)
export function wordPermutations(word: string): number {
  const counts = [...word].reduce<Record<string, number>>((c, ch) => ({ ...c, [ch]: (c[ch] ?? 0) + 1 }), {});
  return Object.values(counts).reduce((r, k) => r / factorial(k), factorial(word.length));
}

// ---------------------------------------------------------------- truth tables
// Rows 000 … 111, the first variable is the most significant bit
export const truthRows = (vars: number): number[][] =>
  Array.from({ length: 2 ** vars }, (_, r) => Array.from({ length: vars }, (_, i) => (r >> (vars - 1 - i)) & 1));

// ---------------------------------------------------------------- graphs (undirected, no loops)
export type Edge = [string, string];

export const degree = (edges: Edge[], v: string): number => edges.filter((e) => e.includes(v)).length;
export const oddVertices = (vertices: string[], edges: Edge[]): string[] => vertices.filter((v) => degree(edges, v) % 2 === 1);

// Index of an edge between a and b that the route has not used yet, or −1
export function freeEdge(edges: Edge[], used: number[], a: string, b: string): number {
  return edges.findIndex((e, i) => !used.includes(i) && ((e[0] === a && e[1] === b) || (e[0] === b && e[1] === a)));
}

// Shortest distances from start (Dijkstra)
export function dijkstra(vertices: string[], edges: [string, string, number][], start: string): Record<string, number> {
  const dist: Record<string, number> = Object.fromEntries(vertices.map((v) => [v, Infinity]));
  dist[start] = 0;
  const left = new Set(vertices);
  while (left.size) {
    const u = [...left].reduce((a, b) => (dist[b] < dist[a] ? b : a));
    left.delete(u);
    for (const [a, b, w] of edges) {
      const v = a === u ? b : b === u ? a : null;
      if (v && left.has(v)) dist[v] = Math.min(dist[v], dist[u] + w);
    }
  }
  return dist;
}
