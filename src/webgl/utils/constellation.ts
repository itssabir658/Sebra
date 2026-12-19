/**
 * Procedural pillar clusters (§4.3 state 1), shared by the Constellation scene and the
 * runway's per-pillar mini constellations. Deterministic: same input, same geometry.
 */
import { HALF_HEIGHT } from '@/lib/freeCamera';
import { CLUSTER_SCALE, COLUMN_BOTTOM, COLUMN_TOP, PENTAGON, type ConstellationFrame } from '@/lib/constellation';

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

export interface ClusterPlace {
  at: Vec3; // centre, in the scene group's local space
  label: 1 | -1; // label above or below the cluster
}

/**
 * Where each pillar cluster stands for a frame (§4.3 state 1, lib/constellation.ts).
 * The column and the row are placed by view fraction, so every cluster and its
 * label stays inside the viewport, between the header and the line of copy.
 */
export function clusterPlaces(n: number, frame: ConstellationFrame): ClusterPlace[] {
  const out: ClusterPlace[] = [];
  for (let i = 0; i < n; i++) {
    const even = i % 2 === 0;
    if (frame.layout === 'ring') {
      const a = (i / n) * Math.PI * 2 + Math.PI / 2;
      out.push({ at: [Math.cos(a) * PENTAGON.rx, Math.sin(a) * PENTAGON.ry, Math.sin(a * 2 + 0.6) * 0.9], label: 1 });
    } else if (frame.layout === 'column') {
      const fy = COLUMN_TOP + ((COLUMN_BOTTOM - COLUMN_TOP) * i) / Math.max(1, n - 1);
      out.push({ at: [((even ? -0.4 : 0.4) * frame.halfSpan) / frame.scale, (fy * HALF_HEIGHT) / frame.scale, even ? 0.35 : -0.35], label: 1 });
    } else {
      const fx = n > 1 ? (i / (n - 1)) * 2 - 1 : 0;
      const dy = 0.4 * CLUSTER_SCALE;
      out.push({ at: [(fx * 0.78 * frame.halfSpan) / frame.scale, even ? dy : -dy, 0], label: even ? 1 : -1 });
    }
  }
  return out;
}
