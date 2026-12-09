/**
 * PLACEHOLDER wordmark (§1.4). Hand-built geometric paths with wide uppercase
 * proportions. Swap the path data below for the master logo SVG later; nothing else in
 * the codebase references the logo.
 */
type Rect = [x: number, y: number, w: number, h: number];

const T = 5; // stroke thickness in viewBox units
const rects: Rect[] = [
  // S
  [0, 0, 44, T], [0, 0, T, 22.5], [0, 17.5, 44, T], [39, 17.5, T, 22.5], [0, 35, 44, T],
  // E
  [58, 0, T, 40], [58, 0, 44, T], [58, 17.5, 38, T], [58, 35, 44, T],
  // B (narrower upper bowl)
  [116, 0, T, 40], [116, 0, 36, T], [147, 0, T, 22.5], [116, 17.5, 44, T], [155, 17.5, T, 22.5], [116, 35, 44, T],
  // R
  [174, 0, T, 40], [174, 0, 44, T], [213, 0, T, 22.5], [174, 17.5, 44, T],
  // A (squared)
  [232, 0, T, 40], [271, 0, T, 40], [232, 0, 44, T], [232, 20, 44, T],
];
const rLeg = 'M196 22.5H203L218 40H211Z';

const d = rects.map(([x, y, w, h]) => `M${x} ${y}h${w}v${h}h${-w}Z`).join('') + rLeg;

export function SebraWordmark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 276 40" className={className} role="img" aria-label="SEBRA" fill="currentColor">
      <path d={d} fillRule="nonzero" />
    </svg>
  );
}
