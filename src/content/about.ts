import { cta } from '@/content/site';

/**
 * About (sheet 05). Positioning and principles only. No team, clients, numbers,
 * locations or history: none have been supplied, so none are stated.
 */
export const about = {
  hero: {
    eyebrow: 'About',
    lines: ['A firm with', 'firm opinions.'],
    lead: 'Sebra is an AI consultancy and engineering practice built around one idea: most operational pain is friction, and friction can be engineered out.',
    actions: [cta.consult, { label: 'Read the opinions', href: '#opinions' }],
  },

  thesis: {
    id: 'thesis',
    label: 'The thesis',
    title: 'Operational compression.',
    aside: 'Our one big idea.',
    body: [
      'Every operation runs on three inputs: time, capital and manual energy. Most of what slows a business down is one of the three being spent where it does not need to be.',
      'We call the removal of that waste operational compression. It is what we measure before an engagement and what we answer for after it. AI is the strongest tool we have for it, which is why AI consultancy and AI engineering sit at the centre of what we do.',
    ],
    inputs: [
      { name: 'Time', line: 'The hours between a request and its result.' },
      { name: 'Capital', line: 'The spend that grows faster than the output.' },
      { name: 'Manual energy', line: 'The work a person does because a system cannot.' },
    ],
  },

  opinions: {
    id: 'opinions',
    label: 'Firm opinions',
    title: 'Six things we will argue for.',
    aside: 'Politely. At length.',
    items: [
      { q: 'Start with the work, not the model.', a: 'The right question is never where AI can be used. It is what is slow, expensive or manual, and why.' },
      { q: 'Draw it before you build it.', a: 'If a system cannot be explained on a page, it cannot be operated at three in the morning.' },
      { q: 'Delete the step before you automate it.', a: 'The cheapest automation is the task nobody has to do at all.' },
      { q: 'Keep a person in the loop until the numbers say otherwise.', a: 'Trust in a system is earned with evidence, then extended on purpose.' },
      { q: 'If it is not measured, it is not finished.', a: 'A system ships with the test that proves it works and the readout that proves it still does.' },
      { q: 'Say no out loud.', a: 'Some problems do not need AI. Some do not need us. We would rather say so than bill for it.' },
    ],
  },

  position: {
    id: 'stance',
    label: 'Where we stand',
    title: 'Black and white.',
    aside: 'No grey areas.',
    from: {
      label: 'Sebra is not',
      title: 'An agency by another name',
      items: ['A generic IT agency.', 'A website shop.', 'An automation reseller with a favourite tool.'],
    },
    to: {
      label: 'Sebra is',
      title: 'A consultancy that builds',
      items: [
        'A technology partner from the first question to production.',
        'An engineering team that asks why before how.',
        'A consultancy that can build what it recommends.',
      ],
    },
    note: 'We build software and web platforms when a system needs one. They are a means, never the pitch.',
  },

  closing: {
    title: 'Bring the friction.',
    aside: 'Leave with less.',
    body: 'Tell us what is slow, expensive or done by hand. We will tell you whether AI is the answer, and what the honest version of it looks like.',
    actions: [cta.consult, cta.explore],
  },
} as const;
