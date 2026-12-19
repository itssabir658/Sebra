import { cta } from '@/content/site';

/** Home (sheet 01). Copy and figure data. */
export const home = {
  hero: {
    eyebrow: 'AI consultancy and engineering',
    lines: ['AI that works', 'for a living.'],
    lead: 'Sebra is an AI consultancy and engineering partner. We find where intelligence earns its keep in your business, design the system, and build it to run in production.',
    actions: [cta.strategy, cta.explore],
  },

  /** The positioning statement, one line per message. */
  position: {
    id: 'position',
    label: 'The position',
    rows: [
      {
        term: 'AI strategy.',
        line: 'We mind your business.',
        body: 'Before a model is chosen, we learn how the work gets done, where the hours and the money go, and which decisions are worth automating. The business problem comes first. The technology has to audition.',
      },
      {
        term: 'Intelligent engineering.',
        line: 'We draw it before we build it.',
        body: 'Every system starts as an architecture you can read: what the model does, what it is not allowed to do, where your data lives and how a person steps in. Then we engineer exactly that.',
      },
      {
        term: 'Real business impact.',
        line: 'We go to production on purpose.',
        body: 'A demo proves a model can do something once. We build for the thousandth request: evaluated, monitored, costed and owned by someone. Impact is whatever is still running next quarter.',
      },
    ],
  },

  disciplines: {
    id: 'disciplines',
    label: 'Two disciplines',
    title: 'Two disciplines.',
    aside: 'One line of thought.',
    intro:
      'Advice that never has to be built is easy to give. Code that was never thought through is easy to write. We do both, in that order, so the plan survives contact with production.',
    items: [
      {
        href: '/ai-consultancy',
        name: 'AI Consultancy',
        line: 'Strategy that ships.',
        body: 'Find the opportunities worth funding, test your readiness honestly, and leave with an architecture and a sequence your engineers can act on.',
        list: [
          'AI strategy and business transformation',
          'AI opportunity assessment',
          'AI readiness and adoption',
          'Data strategy and AI governance',
          'AI architecture and technical roadmaps',
        ],
        more: 'All ten advisory services',
      },
      {
        href: '/ai-engineering',
        name: 'AI Engineering',
        line: 'Built to run. Not to demo.',
        body: 'LLM applications, agents, retrieval and the data plumbing underneath, engineered with evaluation and monitoring from the first commit.',
        list: [
          'LLM-powered applications',
          'AI agents and multi-agent systems',
          'Retrieval-augmented generation',
          'Intelligent workflow automation',
          'Evaluation, monitoring and optimisation',
        ],
        more: 'All twelve things we build',
      },
    ],
  },

  /** Fig. 1: the engagement as a pipeline, in the verbs of the brief. */
  pipeline: {
    id: 'pipeline',
    label: 'Strategy to production',
    title: 'From a hunch to a system.',
    aside: 'Four moves, in order.',
    intro:
      'Most AI work fails at a handover: strategy to architecture, architecture to code, code to operations. We run all four moves as one piece of work.',
    caption: 'Fig. 1. The engagement as a pipeline. You can start at any stage.',
    outputLabel: 'You leave with',
    stages: [
      {
        id: 'identify',
        name: 'Identify',
        line: 'Find where intelligence pays.',
        body: 'We map the work as it actually happens, then rank the places where a model would save time, money or manual effort against what each would cost to get right.',
        output: 'A ranked opportunity map',
        discipline: 'Consultancy',
      },
      {
        id: 'plan',
        name: 'Plan',
        line: 'Decide what to build first, and what never to build.',
        body: 'A strategy is a sequence with reasons. We set the order, the owners, the guardrails and the measure of success before any build starts.',
        output: 'A roadmap with a first release',
        discipline: 'Consultancy',
      },
      {
        id: 'architect',
        name: 'Architect',
        line: 'Draw the system so anyone can read it.',
        body: 'Models, data, integrations and human checkpoints on one page. You see what the system does, what it cannot do and what it will cost to run.',
        output: 'An architecture and a build plan',
        discipline: 'Engineering',
      },
      {
        id: 'engineer',
        name: 'Engineer',
        line: 'Build it for the thousandth request.',
        body: 'We write, evaluate and deploy the system, then watch it under real load. It ships with tests for its behaviour, not only its code.',
        output: 'A system in production',
        discipline: 'Engineering',
      },
    ],
  },

  /** Compression schematic (kept from the first build of the site). */
  schematic: {
    id: 'compression',
    label: 'Operational compression',
    title: 'Time is money.',
    aside: 'We compress both.',
    lead: 'Every engagement is judged against three inputs: the time a process takes, the capital it burns and the manual energy it demands. Scroll or drag across the schematic to compress them.',
    caption: 'Fig. 2. Compression schematic. Indexed values, illustrative.',
    hint: 'DRAG ← TO COMPRESS',
    control: 'Input level. Lower it to compress time, capital and manual energy.',
    inputLabel: 'INPUT INDEX',
    netLabel: 'NET',
    bars: [
      { id: 'time', label: 'TIME', compressed: 0.34 },
      { id: 'capital', label: 'CAPITAL', compressed: 0.58 },
      { id: 'manual', label: 'MANUAL ENERGY', compressed: 0.22 },
    ],
    scale: ['000', '025', '050', '075', '100'],
  },

  systems: {
    id: 'systems',
    label: 'Where it lands',
    title: 'Five systems.',
    aside: 'One instrument.',
    body: 'Consultancy and engineering are the disciplines. These are the five kinds of system we apply them to.',
    action: { label: 'ENTER SYSTEMS', href: '/systems' },
  },

  closing: {
    title: 'Bring the friction.',
    aside: 'Leave with less.',
    body: 'Tell us what is slow, expensive or done by hand. We will tell you whether AI is the answer, and what the honest version of it looks like.',
    actions: [cta.consult, cta.build],
  },
} as const;
