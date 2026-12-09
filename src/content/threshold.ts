/** Threshold hero copy and schematic data (§4.2). */
export const threshold = {
  kicker: '00 // THRESHOLD',
  headline: 'We engineer the removal of friction',
  sub: 'Applied AI, custom software, commerce, spatial systems and verification. One discipline: operational compression.',
  cta: { label: 'ENTER SYSTEMS', href: '/systems' },
  schematic: {
    kicker: '02 // COMPRESSION SCHEMATIC',
    title: 'Every engagement compresses three inputs.',
    lead: 'Scroll or drag across the schematic. Indexed values, illustrative.',
    hint: 'DRAG ← TO COMPRESS',
    bars: [
      { id: 'time', label: 'TIME', compressed: 0.34 },
      { id: 'capital', label: 'CAPITAL', compressed: 0.58 },
      { id: 'manual', label: 'MANUAL ENERGY', compressed: 0.22 },
    ],
    scale: ['000', '025', '050', '075', '100'],
  },
  closing: {
    kicker: '03 // NEXT',
    title: 'Five systems. One instrument.',
  },
} as const;

export const boot = {
  label: 'SEBRA //',
  stages: ['FONTS', 'SCENES', 'SHADERS', 'FRAME'],
} as const;
