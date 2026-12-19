import { HALF_HEIGHT } from '@/lib/freeCamera';

/**
 * How the /systems constellation is framed in a viewport (§4.3 state 1). The WebGL
 * scene places its clusters from these numbers and the DOM line under them is
 * centred from the same ones, so the two cannot drift apart (the same arrangement
 * as lib/runway.ts for the blueprint).
 *
 * Three layouts, so no cluster or label is ever cut off or set on top of another:
 *   ring    landscape: a tilted pentagon, fitted between the index rail and the right edge
 *   column  portrait: a zigzag down the screen
 *   row     a wide, short view (a phone on its side): five across, alternately raised and lowered
 */
export type ConstellationLayout = 'ring' | 'column' | 'row';

export interface ConstellationFrame {
  layout: ConstellationLayout;
  /** Scale of the whole constellation. */
  scale: number;
  /** Its middle, in px from the left edge of the view. */
  centerPx: number;
  /** The same as a world-space offset from the middle of the view, and its vertical offset. */
  shift: number;
  rise: number;
  /** World-space half width the clusters are spread across (column and row). */
  halfSpan: number;
  /** Short pillar names: wherever the full name with its node count would not fit. */
  shortLabels: boolean;
}

/** Below this aspect ratio the view is portrait (the same switch as the monolith poses). */
export const PORTRAIT_ASPECT = 0.9;
/** A landscape view lower than this, in px, uses the row. */
const SHORT_HEIGHT = 560;
/** Width, in px, kept clear on the left for the index rail, which is shown from `lg`. */
export const RAIL_CLEAR = 236;
const RAIL_FROM = 1024;
const EDGE = 16;

/** Radius of one cluster in the constellation's own units. */
export const CLUSTER_SCALE = 0.85;
/** A label sits this far above (or below) the middle of its cluster, in the same units. */
export const LABEL_OFFSET = 1.15;
/** The column: its first and last clusters, as fractions of the half height from the middle of the view. */
export const COLUMN_TOP = 0.58;
export const COLUMN_BOTTOM = -0.24;
/** The ring: radii of the pentagon in world units. */
export const PENTAGON = { rx: 3.1, ry: 1.75 };
/**
 * How far the two outer clusters of the ring stand from its middle. The one on the
 * right is nearer the camera, so it is drawn further out than the one on the left.
 */
const REACH_LEFT = PENTAGON.rx * Math.cos(Math.PI / 10);
const REACH_RIGHT = REACH_LEFT * 1.08;

export function constellationFrame(width: number, height: number): ConstellationFrame {
  const unit = height / (2 * HALF_HEIGHT); // px per world unit on the z = 0 plane
  const rail = width >= RAIL_FROM ? RAIL_CLEAR : 0;
  const shiftOf = (centerPx: number) => (centerPx - width / 2) / unit;

  if (width / height < PORTRAIT_ASPECT) {
    const half = (width - rail) / 2;
    const centerPx = rail + half;
    const scale = Math.min(0.62, half / unit / 2.8);
    // On a short screen the whole column moves down until its first label clears the header.
    const firstLabel = height / 2 - (COLUMN_TOP * HALF_HEIGHT + LABEL_OFFSET * scale) * unit * 1.02;
    return {
      layout: 'column',
      scale,
      centerPx,
      shift: shiftOf(centerPx),
      rise: -Math.max(0, 76 - firstLabel) / unit,
      halfSpan: half / unit,
      shortLabels: width < 768,
    };
  }

  const left = Math.max(rail, EDGE);

  if (height < SHORT_HEIGHT) {
    const half = (width - EDGE - left) / 2;
    const centerPx = left + half;
    // The band between the header and the line of copy under the constellation.
    const top = 72;
    const bottom = height * 0.86 - 56;
    // Two rows of clusters, with one line of labels above them and one below.
    const fitHeight = (bottom - top - 16) / ((2 * LABEL_OFFSET + 0.8 * CLUSTER_SCALE) * unit);
    const fitWidth = (0.39 * half * 0.42) / (CLUSTER_SCALE * unit);
    return {
      layout: 'row',
      scale: Math.max(0.4, Math.min(1.2, fitHeight, fitWidth)),
      centerPx,
      shift: shiftOf(centerPx),
      rise: (height / 2 - (top + bottom) / 2) / unit,
      halfSpan: half / unit,
      shortLabels: true,
    };
  }

  // The largest ring whose outer labels still fit between the rail and the right edge.
  const shortLabels = width < 768;
  const label = shortLabels ? 90 : 140; // half the width of the longest label, px
  const room = width - EDGE - left - 2 * label;
  const scale = Math.max(0.4, Math.min(1, room / ((REACH_LEFT + REACH_RIGHT) * unit)));
  const least = left + label + scale * REACH_LEFT * unit;
  const most = width - EDGE - label - scale * REACH_RIGHT * unit;
  const centerPx = Math.max(least, Math.min(width / 2, most));
  return { layout: 'ring', scale, centerPx, shift: shiftOf(centerPx), rise: 0, halfSpan: 0, shortLabels };
}
