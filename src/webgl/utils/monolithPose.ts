/**
 * Where the monolith stands on each sheet (§4.2). The site is one drawing set and
 * the monolith is its one subject, so each page shows it in a different attitude
 * and a route change moves it from one to the next: the page transition.
 *
 * Positions are fractions of the visible half-width / half-height, so the slab
 * keeps its place beside the copy at any aspect ratio.
 */
export interface MonolithPose {
  fx: number; // centre, -1 (left edge) … 1 (right edge)
  fy: number; // centre, -1 (bottom) … 1 (top)
  scale: number;
  squash: number; // height multiplier: 1 standing, → 0 pressed flat
  roll: number; // radians about the view axis: 0 upright, π/2 lying down
  spin: number; // rest spin multiplier; 0 holds the slab still
}

export const POSE_KEYS = ['fx', 'fy', 'scale', 'squash', 'roll', 'spin'] as const;

const STANDING: MonolithPose = { fx: 0.6, fy: 0, scale: 1, squash: 1, roll: 0, spin: 1 };

/** Landscape poses by route. A route that is missing here is the 404 sheet. */
const SHEETS: Record<string, Partial<MonolithPose>> = {
  // 01 Threshold: the instrument, standing.
  '/': {},
  // 02 AI Consultancy: laid down like a plan on the table.
  '/ai-consultancy': { roll: Math.PI / 2 - 0.12, scale: 0.86, fx: 0.56, fy: -0.04 },
  // 03 AI Engineering: closer, at working scale.
  '/ai-engineering': { scale: 1.28, fx: 0.64 },
  // 05 About: held still. A firm stance.
  '/about': { spin: 0, scale: 0.94 },
  // 06 Contact: stepped back, out of the way of the form.
  '/contact': { scale: 0.62, fx: 0.7, fy: 0.16 },
};

/** "This page has been compressed. Completely." */
const COMPRESSED: Partial<MonolithPose> = { squash: 0.025, spin: 0, fx: 0.52 };

/**
 * Portrait viewports: the copy takes the full width, so the slab stands at the right
 * edge, cropped by it, and never sits behind small text.
 */
const PORTRAIT: Record<string, Partial<MonolithPose>> = {
  '/': { fx: 0.74, fy: 0.2, scale: 0.86 },
  '/ai-consultancy': { fx: 0.5, fy: 0.5, scale: 0.6 },
  '/ai-engineering': { fx: 0.8, fy: 0.16, scale: 1.1 },
  '/about': { fx: 0.74, fy: 0.2, scale: 0.8 },
  '/contact': { fx: 0.76, fy: 0.3, scale: 0.56 },
};
const PORTRAIT_COMPRESSED: Partial<MonolithPose> = { fx: 0, fy: 0.28, scale: 0.8 };

export function poseFor(route: string, aspect: number): MonolithPose {
  const known = route in SHEETS;
  const pose = { ...STANDING, ...(known ? SHEETS[route] : COMPRESSED) };
  if (aspect < 0.9) Object.assign(pose, known ? PORTRAIT[route] : PORTRAIT_COMPRESSED);
  return pose;
}
