import { cta } from '@/content/site';

/**
 * AI Consultancy (sheet 02). The ten services are the ones named in the brief; each is
 * written as the business problem it answers, then what Sebra does, then what the
 * client leaves with. Engagement steps and deliverables are draft copy for the owner
 * to confirm. Nothing here states a price, a duration or a client.
 */
export const consultancy = {
  hero: {
    eyebrow: 'AI consultancy',
    lines: ['Strategy', 'that ships.'],
    lead: 'Before anyone buys a platform or trains a model, we work out where AI earns its place in your business, what it will take to get there and what to build first.',
    actions: [cta.strategy, { label: 'How an engagement runs', href: '#engagement' }],
  },

  shift: {
    id: 'shift',
    label: 'The shift',
    title: 'Less artificial.',
    aside: 'More intelligence.',
    intro:
      'AI rarely fails for lack of models. It fails for lack of a decision: about which problem matters, who owns it and how anyone will know it worked. Consultancy is how those decisions get made.',
    from: {
      label: 'Current state',
      title: 'AI as a side project',
      items: [
        'Pilots chosen because a tool was available',
        'An owner for the experiment, none for the outcome',
        'Data readiness assumed, then discovered',
        'Success described in adjectives',
        'Risk reviewed after the launch date is set',
      ],
    },
    to: {
      label: 'Target state',
      title: 'AI as an operating decision',
      items: [
        'Opportunities ranked by value and by effort',
        'A named owner and a number for each one',
        'Data, access and quality checked before design',
        'Success defined as a measure you already track',
        'Guardrails written into the architecture',
      ],
    },
  },

  /** Fig. 1: an illustrative opportunity map. Positions are 0..1 on each axis. */
  map: {
    id: 'map',
    label: 'Opportunity map',
    title: 'Not everything deserves a model.',
    aside: 'We find what does.',
    intro:
      'An opportunity assessment puts every candidate on one map: what it is worth against what it would take. Select a mark to see why it sits where it does.',
    caption: 'Fig. 1. Opportunity map. Illustrative marks, not client data. Yours is drawn from your own operations.',
    axisX: 'Effort to get right',
    axisY: 'Value to the business',
    low: 'Low',
    high: 'High',
    quadrants: { tl: 'Do first', tr: 'Plan properly', bl: 'Buy, do not build', br: 'Leave alone' },
    points: [
      { id: 'documents', label: 'Document intake', x: 0.3, y: 0.88, verdict: 'Do first', note: 'Invoices, forms and contracts arrive unstructured and are re-keyed by hand. Extraction with validation pays back quickly.' },
      { id: 'triage', label: 'Support triage', x: 0.2, y: 0.68, verdict: 'Do first', note: 'High volume, clear categories, and a person still approves the reply. Usually a fast first release.' },
      { id: 'knowledge', label: 'Knowledge search', x: 0.4, y: 0.57, verdict: 'Do first', note: 'The answers exist but nobody can find them. Retrieval over your own documents, with the sources shown.' },
      { id: 'forecast', label: 'Demand forecasting', x: 0.7, y: 0.78, verdict: 'Plan properly', note: 'Real value, but it leans on clean history and a pipeline that keeps it fresh. Worth doing properly, not quickly.' },
      { id: 'agent', label: 'Back-office agent', x: 0.86, y: 0.68, verdict: 'Plan properly', note: 'Tempting. It needs permissions, an audit trail and exception handling before it touches a ledger. Stage it.' },
      { id: 'summaries', label: 'Meeting summaries', x: 0.14, y: 0.28, verdict: 'Buy, do not build', note: 'Cheap and pleasant. A product already does this well, so buying beats building.' },
      { id: 'chatbot', label: 'A chatbot, because a rival has one', short: 'Me-too chatbot', x: 0.6, y: 0.16, verdict: 'Leave alone', note: 'No owner, no measure and no problem statement. We will say so.' },
    ],
  },

  advise: {
    id: 'advise',
    label: 'What we advise on',
    title: 'Ten questions we are paid to answer.',
    aside: 'Mostly: where, whether and in what order.',
    problemLabel: 'The problem',
    workLabel: 'What we do',
    leaveLabel: 'You leave with',
    groups: [
      {
        name: 'Direction',
        items: [
          {
            name: 'AI strategy and business transformation',
            problem: 'You have more AI ideas than budget, and no shared view of which ones change the business.',
            work: 'We tie AI to the few outcomes leadership already cares about, then set a sequence that funds itself as it goes.',
            leave: 'A strategy on a page, and the reasoning behind it.',
          },
          {
            name: 'AI opportunity assessment',
            problem: 'Nobody can say which use case to do first, or what it is worth.',
            work: 'We map your processes, size each opportunity against its effort and rank them. Some get cut. That is the point.',
            leave: 'A ranked opportunity map with estimates you can challenge.',
          },
          {
            name: 'AI product consulting',
            problem: 'You want AI inside a product customers pay for, and it has to be more than a feature.',
            work: 'We shape what the model should do for the user, what it must never do and how the product earns from it.',
            leave: 'A product definition with scope, risks and a first release.',
          },
        ],
      },
      {
        name: 'Readiness',
        items: [
          {
            name: 'AI readiness and adoption consulting',
            problem: 'The technology is ready before the organisation is.',
            work: 'We look at skills, process, data and appetite honestly, then plan adoption around the people who will live with the system.',
            leave: 'A readiness assessment and an adoption plan.',
          },
          {
            name: 'Data strategy and AI governance',
            problem: 'The data is scattered, the rules are unwritten and the risk team is nervous.',
            work: 'We define what data the system may use, who is accountable, how outputs are reviewed and what gets logged.',
            leave: 'A data plan and a governance model people will follow.',
          },
        ],
      },
      {
        name: 'Operations',
        items: [
          {
            name: 'AI workflow transformation',
            problem: 'The process was designed around manual work, so bolting a model on only moves the queue.',
            work: 'We redesign the workflow around what a model does well and what a person should still decide.',
            leave: 'A redesigned workflow with every handoff drawn.',
          },
          {
            name: 'Business process intelligence',
            problem: 'You suspect where the time goes. You cannot prove it.',
            work: 'We measure the process as it actually runs and show where time, capital and manual energy leak.',
            leave: 'A measured baseline to judge every later change against.',
          },
        ],
      },
      {
        name: 'Architecture',
        items: [
          {
            name: 'AI architecture and technical roadmaps',
            problem: 'Your engineers need more than a slide with a box marked AI.',
            work: 'We choose patterns, models and infrastructure for the problem, and draw the system at the level engineers build from.',
            leave: 'A reference architecture and a phased roadmap.',
          },
          {
            name: 'Enterprise AI integration strategy',
            problem: 'The model is the easy part. Your ERP, your CRM and your permissions are not.',
            work: 'We plan how AI reaches your systems of record: identity, access, data flow and failure modes.',
            leave: 'An integration plan your security team can sign.',
          },
          {
            name: 'AI implementation planning',
            problem: 'A good strategy still dies without a sequence, a budget and an owner.',
            work: 'We turn the roadmap into releases, each with a scope, a team and the criteria for moving on.',
            leave: 'A delivery plan with a defined first release.',
          },
        ],
      },
    ],
  },

  engagement: {
    id: 'engagement',
    label: 'How it runs',
    title: 'Short on theatre.',
    aside: 'Long on decisions.',
    steps: [
      { name: 'Listen', body: 'We start with the people doing the work and the numbers the business is run on. No model talk yet.' },
      { name: 'Map', body: 'Processes, data and systems go on one page. Opportunities are sized and ranked in the open.' },
      { name: 'Decide', body: 'You choose what to fund, what to stage and what to drop. We bring the trade-offs and a recommendation.' },
      { name: 'Plan', body: 'The chosen work becomes an architecture, a roadmap and a first release that your team or ours can build.' },
    ],
  },

  governance: {
    id: 'governance',
    label: 'Governance',
    title: 'Rules of the road.',
    aside: 'Written before the traffic.',
    intro:
      'Governance works when it is part of the design, not a review at the end. Every strategy we write answers four questions before any build begins.',
    questions: [
      { q: 'What may the system see?', a: 'The data it can read, where that data lives and what never leaves your boundary.' },
      { q: 'What may it do?', a: 'The actions it can take alone, the ones that need approval and the ones it cannot take at all.' },
      { q: 'Who answers for it?', a: 'A named owner for the outcome, and a way for a person to overrule the machine.' },
      { q: 'How do we know it works?', a: 'The evaluation it must pass before release, and the measures watched after.' },
    ],
  },

  closing: {
    title: 'Start with the question.',
    aside: 'We will bring the map.',
    body: 'One conversation is enough to tell whether there is an opportunity worth assessing. If there is not, we will say that too.',
    actions: [cta.consult, cta.explore],
  },
} as const;
