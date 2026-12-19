import type { PillarId } from '@/types/sebra';

/**
 * Contact (sheet 06) and the Diagnostic Intake terminal (CLAUDE.md §4.4).
 * The option ids are the wire format of POST /api/intake; keep them in sync with
 * src/lib/intake.ts.
 */
export const FRICTION = ['time', 'capital', 'manual'] as const;
export type FrictionId = (typeof FRICTION)[number];

export const NEEDS = ['strategy', 'engineering', 'both', 'unsure'] as const;
export type NeedId = (typeof NEEDS)[number];

export const contact = {
  hero: {
    eyebrow: 'Contact',
    lines: ['Brief us.', 'Briefly.'],
    lead: 'Three short steps. Tell us where the friction is, what kind of help you want and how to reach you.',
  },

  /** Chapter heading above the terminal. */
  chapter: { id: 'intake', label: 'Diagnostic intake', title: 'Three steps.', aside: 'No small talk.' },

  intake: {
    title: 'Diagnostic intake',
    stepLabel: 'Step',
    of: 'of',
    back: 'BACK',
    next: 'CONTINUE',
    dispatch: 'DISPATCH',
    again: 'SEND ANOTHER',
    optional: 'optional',
    steps: [
      { id: 'friction', name: 'Friction vector', question: 'Where does it hurt?', hint: 'Choose every one that applies.' },
      { id: 'need', name: 'Engagement', question: 'What kind of help?', hint: 'Choose one. You can add the systems involved.' },
      { id: 'dispatch', name: 'Dispatch', question: 'Where do we reply?', hint: 'A person reads every brief.' },
    ],
    friction: [
      { id: 'time', label: 'TIME', line: 'Things take too long.' },
      { id: 'capital', label: 'CAPITAL', line: 'Things cost too much.' },
      { id: 'manual', label: 'MANUAL ENERGY', line: 'People do work a system should.' },
    ] satisfies { id: FrictionId; label: string; line: string }[],
    needs: [
      { id: 'strategy', label: 'AI strategy', line: 'Work out where AI pays and what to build first.' },
      { id: 'engineering', label: 'AI engineering', line: 'Design and build a system.' },
      { id: 'both', label: 'Strategy, then build', line: 'From the first question to production.' },
      { id: 'unsure', label: 'Not sure yet', line: 'Describe the problem. We will say which.' },
    ] satisfies { id: NeedId; label: string; line: string }[],
    domainsLabel: 'Systems involved',
    domains: [
      { id: '01', label: 'Applied AI & Automation' },
      { id: '02', label: 'Custom Software & Web' },
      { id: '03', label: 'Commerce & Ops' },
      { id: '04', label: 'Spatial & PropTech' },
      { id: '05', label: 'Audits & Verification' },
    ] satisfies { id: PillarId; label: string }[],
    fields: {
      name: { label: 'Name', placeholder: 'Your name' },
      email: { label: 'Work email', placeholder: 'you@company.com' },
      company: { label: 'Company', placeholder: 'Where you work' },
      context: { label: 'One line of context', placeholder: 'What is slow, expensive or done by hand?' },
      /** Honeypot. Hidden from people; bots fill it in. */
      website: { label: 'Leave this field empty' },
    },
    errors: {
      friction: 'Choose at least one friction vector.',
      need: 'Choose the kind of help you want.',
      name: 'Enter your name.',
      email: 'Enter an email address we can reply to.',
      context: 'Add one line of context so we know where to start.',
      network: 'The brief did not send. Nothing was lost on your side: check your connection and dispatch again.',
      server: 'The brief was refused by the server. Check the fields and dispatch again.',
    },
    transmission: ['ENCODING BRIEF', 'OPENING CHANNEL', 'TRANSMITTING', 'RECEIVED'],
    success: {
      title: 'Brief received.',
      body: 'It reached us. A person will read it and reply to',
      dryRun: 'Test mode. Delivery is not switched on for this site yet, so your brief was recorded on the server but not emailed.',
    },
    summaryLabel: 'Brief',
  },

  notes: {
    id: 'after',
    label: 'What happens next',
    title: 'Then what?',
    aside: 'Then this.',
    items: [
      { q: 'It goes to a person.', a: 'The form emails Sebra directly. No ticket queue, no chatbot.' },
      { q: 'We reply by email.', a: 'With questions, a time to talk or an honest no.' },
      { q: 'Nothing follows you around.', a: 'This site sets no cookies and runs no analytics. Your browser remembers two things: whether sound is on, and that the opening sequence has played.' },
    ],
    emailLabel: 'Prefer email?',
  },
} as const;
