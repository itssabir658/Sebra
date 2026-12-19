/**
 * Site-wide data: identity, the sheet set (every page in reading order), navigation
 * and the four calls to action. Nothing here is invented business information; a value
 * Sebra has not supplied (the contact address) is read from the environment and left
 * out when unset. The site's public origin is resolved in src/lib/seo.ts.
 */

export interface Sheet {
  /** Position in the set. The site reads like a drawing set: one sheet per page. */
  no: string;
  href: string;
  /** Short label for navigation. */
  label: string;
  /** Full title for the title block, pager and metadata. */
  title: string;
  /** One line shown in the pager and the menu. */
  line: string;
}

export const sheets: Sheet[] = [
  { no: '01', href: '/', label: 'Home', title: 'Threshold', line: 'AI that works for a living.' },
  { no: '02', href: '/ai-consultancy', label: 'Consultancy', title: 'AI Consultancy', line: 'Strategy that ships.' },
  { no: '03', href: '/ai-engineering', label: 'Engineering', title: 'AI Engineering', line: 'Built to run. Not to demo.' },
  { no: '04', href: '/systems', label: 'Systems', title: 'Systems', line: 'Five systems. One instrument.' },
  { no: '05', href: '/about', label: 'About', title: 'About', line: 'A firm with firm opinions.' },
  { no: '06', href: '/contact', label: 'Contact', title: 'Contact', line: 'Brief us. Briefly.' },
];

export const sheetFor = (href: string) => sheets.find((s) => s.href === href)!;
export const nextSheet = (href: string) => {
  const i = sheets.findIndex((s) => s.href === href);
  return sheets[(i + 1) % sheets.length];
};

/** Header navigation: the two disciplines first, then where they are applied. */
export const primaryNav = sheets.filter((s) => ['/ai-consultancy', '/ai-engineering', '/systems', '/about'].includes(s.href));

export type Intent = 'strategy' | 'build' | 'consultation';

/** The four calls to action, named once and reused everywhere. */
export const cta = {
  strategy: { label: 'Discuss your AI strategy', href: '/contact?intent=strategy' },
  explore: { label: 'Explore AI engineering', href: '/ai-engineering' },
  build: { label: 'Build with Sebra', href: '/contact?intent=build' },
  consult: { label: 'Book a consultation', href: '/contact?intent=consultation' },
} as const;

export const site = {
  name: 'SEBRA',
  /** The positioning statement, verbatim from the brief. */
  statement: ['AI strategy.', 'Intelligent engineering.', 'Real business impact.'],
  title: 'SEBRA | AI consultancy and engineering',
  description:
    'Sebra is an AI consultancy and engineering partner. We find where intelligence pays, design the system and build it to run in production.',
  /** Optional public contact address. Shown only when the owner sets it. */
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || null,
  /** The card shown when a link to the site is shared (public/og-image.png). */
  shareImage: { url: '/og-image.png', width: 1200, height: 630, type: 'image/png', alt: 'SEBRA. AI strategy. Intelligent engineering. Real business impact.' },
  footer: {
    line: 'All rights reserved. All friction removed.',
    privacy: 'No cookies. No analytics.',
    top: 'Back to top',
  },
  menu: { open: 'Menu', close: 'Close' },
} as const;

export const boot = {
  label: 'SEBRA //',
  stages: ['FONTS', 'SCENES', 'SHADERS', 'FRAME'],
} as const;

export const notFound = {
  eyebrow: 'Sheet not found',
  lines: ['This page has', 'been compressed.'],
  aside: 'Completely.',
  body: 'The address does not match any sheet in the set. Nothing is broken on your side.',
  action: { label: 'Back to the threshold', href: '/' },
} as const;
