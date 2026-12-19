import { boxSegments, circleSegments } from '@/webgl/utils/geometry';

/**
 * Procedural CAD drawings for the runway flanks (§4.3): gyroscope, building section,
 * machinery. Built in CSS px, standing up from the runway plane (+z is "up").
 */
type Builder = (out: number[], x: number, y: number) => void;

const gyroscope: Builder = (out, x, y) => {
  const c: [number, number, number] = [x, y, 150];
  circleSegments(out, c, 120, 'xy');
  circleSegments(out, c, 120, 'xz');
  circleSegments(out, c, 120, 'yz');
  circleSegments(out, c, 82, 'xy', 32);
  out.push(x, y, 0, x, y, 30); // stand
  circleSegments(out, [x, y, 0], 60, 'xy', 24);
};

const building: Builder = (out, x, y) => {
  const floors = 6;
  for (let f = 0; f < floors; f++) {
    const z0 = f * 48;
    boxSegments(out, [x - 110, y - 70, z0], [x + 110, y + 70, z0 + 48]);
  }
  // section cut: columns
  for (let i = -2; i <= 2; i++) out.push(x + i * 44, y + 70, 0, x + i * 44, y + 70, floors * 48);
};

const machinery: Builder = (out, x, y) => {
  const c: [number, number, number] = [x, y, 120];
  circleSegments(out, c, 110, 'xz', 40);
  circleSegments(out, c, 70, 'xz', 32);
  circleSegments(out, c, 18, 'xz', 16);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    out.push(x + Math.cos(a) * 110, y, 120 + Math.sin(a) * 110, x + Math.cos(a) * 128, y, 120 + Math.sin(a) * 128);
  }
  boxSegments(out, [x - 140, y - 40, 0], [x + 140, y + 40, 12]);
};

const BUILDERS = [gyroscope, building, machinery];

/** Flank drawings on both sides of a runway of the given length (px). */
export function flankSchematics(length: number, halfWidth: number, spacing = 1800): number[] {
  const out: number[] = [];
  let k = 0;
  for (let v = 600; v < length + 1200; v += spacing) {
    BUILDERS[k % 3](out, -halfWidth, -v);
    BUILDERS[(k + 1) % 3](out, halfWidth, -v - spacing / 2);
    k++;
  }
  return out;
}
