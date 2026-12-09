/**
 * Procedural pillar clusters (§4.3 state 1), shared by the Constellation scene and the
 * runway's per-pillar mini constellations. Deterministic: same input, same geometry.
 */
export type Vec3 = [number, number, number];

function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export interface ClusterGeometry {
  nodes: Vec3[]; // unit-radius local positions
  edges: number[]; // flat xyz pairs: hub → node, node → nearest neighbour
}

export function buildCluster(count: number, seed: number): ClusterGeometry {
  const r = rng(seed);
  const nodes: Vec3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / Math.max(1, count - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const th = golden * i + r() * 0.6;
    const k = 0.65 + r() * 0.35;
    nodes.push([Math.cos(th) * rad * k, y * k * 0.8, Math.sin(th) * rad * k]);
  }
  const edges: number[] = [];
  for (const n of nodes) edges.push(0, 0, 0, ...n);
  nodes.forEach((a, i) => {
    let best = -1;
    let bestD = Infinity;
    nodes.forEach((b, j) => {
      if (i === j) return;
      const d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
      if (d < bestD) {
        bestD = d;
        best = j;
      }
    });
    if (best > i || nodes.length < 3) edges.push(...a, ...nodes[best]);
  });
  return { nodes, edges };
}

/** Pillar cluster centers on a tilted pentagon. */
export function clusterCenters(n: number): Vec3[] {
  const out: Vec3[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.PI / 2;
    out.push([Math.cos(a) * 3.1, Math.sin(a) * 1.75, Math.sin(a * 2 + 0.6) * 0.9]);
  }
  return out;
}

export const CLUSTER_SCALE = 0.85;
