import { lerp } from '@/lib/math';

/**
 * Shared runway geometry (§4.3 state 3). The DOM column and the WebGL grid both
 * derive their transform from these numbers every frame, from the same inputs
 * (window.scrollY + the tweened tilt `t`), so they cannot drift apart.
 */
export const PERSPECTIVE = 1400; // CSS px

/** Routes that run on the runway engine (§4.3). Everything else is an editorial sheet. */
export const isRunwayRoute = (route: string) => route.startsWith('/systems');

export const TILT_DEG = 55;
export const TILT_SCALE = 0.6;
export const PIVOT_Y = 0.3; // pivot height in blueprint, fraction of viewport height
export const TILT_Z = -260; // push the plane back so the near end stays on screen

export interface RunwayPose {
  angle: number; // degrees
  scale: number;
  originY: number; // px
  z: number; // px
}

export function runwayPose(t: number, vh: number): RunwayPose {
  return {
    angle: TILT_DEG * t,
    scale: lerp(1, TILT_SCALE, t),
    originY: lerp(0, vh * PIVOT_Y, t),
    z: lerp(0, TILT_Z, t),
  };
}

/** CSS transform for the column (transform-origin: 50% 0). */
export function runwayCss(p: RunwayPose, scroll: number) {
  return `translate3d(0px, ${p.originY}px, ${p.z}px) rotateX(${p.angle}deg) scale(${p.scale}) translate3d(0px, ${-scroll}px, 0px)`;
}

/** Depth marker spacing along the runway: 1 CSS px = 1 "mm". */
export const DEPTH_STEP = 1500;
export const RUNWAY_GUTTER = 64; // ticks sit this far outside the column edge
