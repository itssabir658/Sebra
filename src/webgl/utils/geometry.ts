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
