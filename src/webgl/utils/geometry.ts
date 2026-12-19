import * as THREE from 'three';

/** Square grid of line segments on the XZ plane. */
export function gridSegments(size: number, step: number): THREE.BufferGeometry {
  const half = size / 2;
  const pts: number[] = [];
  for (let v = -half; v <= half + 1e-6; v += step) {
    pts.push(-half, 0, v, half, 0, v);
    pts.push(v, 0, -half, v, 0, half);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return g;
}

/** Registration crosshairs (CAD "+" marks) at the given points. */
export function crossMarks(points: [number, number, number][], arm: number): THREE.BufferGeometry {
  const pts: number[] = [];
  for (const [x, y, z] of points) {
    pts.push(x - arm, y, z, x + arm, y, z);
    pts.push(x, y - arm, z, x, y + arm, z);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return g;
}

/** Replace a BufferGeometry's positions in place (no new material / program). */
export function setPositions(g: THREE.BufferGeometry, pts: number[]) {
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  g.computeBoundingSphere();
}

/** Circle (polyline as segments) in a given plane. */
export function circleSegments(
  out: number[],
  c: [number, number, number],
  r: number,
  plane: 'xy' | 'xz' | 'yz',
  n = 48,
) {
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2;
    const a1 = ((i + 1) / n) * Math.PI * 2;
    for (const a of [a0, a1]) {
      const u = Math.cos(a) * r;
      const v = Math.sin(a) * r;
      if (plane === 'xy') out.push(c[0] + u, c[1] + v, c[2]);
      else if (plane === 'xz') out.push(c[0] + u, c[1], c[2] + v);
      else out.push(c[0], c[1] + u, c[2] + v);
    }
  }
}

/** Axis-aligned box edges. */
export function boxSegments(out: number[], min: [number, number, number], max: [number, number, number]) {
  const [x0, y0, z0] = min;
  const [x1, y1, z1] = max;
  const c = [
    [x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0],
    [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1],
  ];
  const e = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (const [a, b] of e) out.push(...c[a], ...c[b]);
}
