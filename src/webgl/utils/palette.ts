/**
 * Mirror of the solid color tokens in src/app/globals.css (§1.2).
 * Shaders and materials read colors from here; never retype a hex elsewhere.
 * `npm run check:palette` verifies this file against globals.css.
 */
export const palette = {
  obsidian: '#060608',
  carbon: '#0d0e12',
  'carbon-2': '#0f1015',
  'carbon-3': '#111217',
  'carbon-4': '#0e1014',
  'carbon-5': '#121318',
  ink: '#eae8e3',
  mist: '#a9acb4',
  slate: '#80848e',
  signal: '#c4d4e0',
} as const;

/** Hairline alphas (white at these opacities). */
export const hairline = { base: 0.06, strong: 0.12 } as const;

export type PaletteKey = keyof typeof palette;
