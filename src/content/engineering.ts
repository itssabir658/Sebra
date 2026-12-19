import { cta } from '@/content/site';

/**
 * AI Engineering (sheet 03). The twelve capabilities are the ones named in the brief,
 * each written as the problem it retires. Figures are reference architectures and
 * are labelled conceptual: they describe a pattern, not a client system, and every
 * value in them is an example.
 */
export const engineering = {
  hero: {
    eyebrow: 'AI engineering',
    lines: ['Built to run.', 'Not to demo.'],
    lead: 'We design and build AI systems that hold up on an ordinary Tuesday: real data, real users, real cost limits. Then we measure them, so you know they still do.',
    actions: [cta.build, { label: 'See the architecture', href: '#architecture' }],
  },

  shift: {
    id: 'production',
    label: 'The shift',
    title: 'Demos are easy.',
    aside: 'Production is Tuesday.',
    intro:
      'A prototype answers one question once. A production system answers thousands, from people who did not write the prompt, against data that changed overnight. The difference is engineering.',
    from: {
      label: 'Current state',
      title: 'A prototype',
      items: [
        'One prompt, tuned by hand',
        'Works on the examples it was shown',
        'Nobody knows what a wrong answer costs',
        'Keys in a notebook, data on a laptop',
        'Fails silently',
      ],
    },
    to: {
      label: 'Target state',
      title: 'A production system',
      items: [
        'Prompts, models and data under version control',
        'Scored against an evaluation set on every change',
        'A latency and cost budget for every request',
        'Access controlled, every action logged',
        'Fails loudly, falls back safely',
      ],
    },
  },

  /** Fig. 1: reference architecture for an agentic system. */
  architecture: {
    id: 'architecture',
    label: 'Reference architecture',
    title: 'Every box earns its place.',
    aside: 'Every arrow is a decision.',
    intro:
      'This is the shape most production AI systems share. Select a component to see what it does and what goes wrong without it.',
    caption: 'Fig. 1. Agentic system, reference architecture. Conceptual, not a client system.',
    doesLabel: 'What it does',
    withoutLabel: 'Without it',
    lanes: [
      { id: 'request', name: 'Request path' },
      { id: 'context', name: 'Context' },
      { id: 'action', name: 'Action' },
      { id: 'control', name: 'Control', note: 'Applies to every step above.' },
    ],
    nodes: [
      { id: 'interface', lane: 'request', label: 'Interface', does: 'Where people or other systems make a request: a chat panel, an API, a queue of documents.', without: 'Capability nobody can reach from the tools they already use.' },
      { id: 'gateway', lane: 'request', label: 'Gateway', does: 'Checks who is asking and what they are allowed to ask for. Applies rate and cost limits.', without: 'One runaway loop spends the month in a night.' },
      { id: 'orchestrator', lane: 'request', label: 'Orchestrator', does: 'Breaks a request into steps and decides which agent, model or tool handles each one.', without: 'A single giant prompt that nobody can debug.' },
      { id: 'agents', lane: 'request', label: 'Agents', does: 'Specialised workers with one narrow job each: research, draft, check, act.', without: 'One generalist doing everything adequately and nothing reliably.' },
      { id: 'models', lane: 'request', label: 'Model gateway', does: 'Routes each step to the model that fits it on quality, speed and cost, and can swap one out.', without: 'Lock-in to one vendor and one price list.' },
      { id: 'retrieval', lane: 'context', label: 'Retrieval', does: 'Finds the passages that matter in your own documents and ranks them before the model reads anything.', without: 'Confident answers from memory, with no source.' },
      { id: 'knowledge', lane: 'context', label: 'Knowledge store', does: 'Your documents and records, indexed along with their permissions and their age.', without: 'Stale or restricted content leaking into answers.' },
      { id: 'memory', lane: 'context', label: 'Memory', does: 'Holds the state of a conversation or a task, so a long job can pause, resume and be audited.', without: 'Every step starts from nothing.' },
      { id: 'tools', lane: 'action', label: 'Tools', does: 'The actions the system may take: look up an order, file a ticket, draft an email.', without: 'A system that can talk about the work but cannot do any.' },
      { id: 'records', lane: 'action', label: 'Systems of record', does: 'Your CRM, ERP, databases and files. The system reads from them and writes back through controlled interfaces.', without: 'A second copy of the truth that slowly drifts.' },
      { id: 'approval', lane: 'action', label: 'Human approval', does: 'A person confirms the steps that carry risk: payments, sends, deletions.', without: 'Autonomy with nobody to answer for it.' },
      { id: 'guardrails', lane: 'control', label: 'Guardrails', does: 'Rules checked on the way in and on the way out: what must never be asked, said or done.', without: 'Policy that lives in a document, not in the system.' },
      { id: 'evals', lane: 'control', label: 'Evaluation', does: 'A test set of real cases the system is scored against before every release.', without: 'Each change is a guess.' },
      { id: 'observability', lane: 'control', label: 'Observability', does: 'Every request traced: what was retrieved, what was called, what it cost and how long it took.', without: 'Complaints you cannot reproduce.' },
    ],
    /** Directed links drawn between nodes. */
    links: [
      ['interface', 'gateway'],
      ['gateway', 'orchestrator'],
      ['orchestrator', 'agents'],
      ['agents', 'models'],
      ['orchestrator', 'retrieval'],
      ['retrieval', 'knowledge'],
      ['orchestrator', 'memory'],
      ['agents', 'tools'],
      ['tools', 'records'],
      ['tools', 'approval'],
    ],
  },

  build: {
    id: 'build',
    label: 'What we build',
    title: 'Twelve things we build.',
    aside: 'And the problems they retire.',
    problemLabel: 'The problem',
    workLabel: 'What we build',
    groups: [
      {
        name: 'Applications',
        items: [
          {
            name: 'Custom AI application development',
            tag: 'Fit, not retrofit.',
            problem: 'Off-the-shelf tools cover the average case. Your process is not average.',
            work: 'Applications designed around your workflow, your data and your users, with AI where it helps and plain software where it does not.',
          },
          {
            name: 'LLM-powered applications',
            tag: 'Fewer tabs. Fewer pastes.',
            problem: 'Teams paste the same context into a chat window all day.',
            work: 'Language-model features built into the tools people already use: drafting, summarising, classifying, extracting.',
          },
          {
            name: 'AI-powered SaaS products',
            tag: 'Margins that survive usage.',
            problem: 'You are building a product, and the model is part of what customers pay for.',
            work: 'Multi-tenant products with metering, isolation and per-customer behaviour engineered in from the start.',
          },
        ],
      },
      {
        name: 'Agents and automation',
        items: [
          {
            name: 'AI agents and multi-agent systems',
            tag: 'Autonomy, with adult supervision.',
            problem: 'The work needs several steps, several tools and a judgement call in the middle.',
            work: 'Agents with one narrow job each, clear permissions, an audit trail and a human gate where it matters.',
          },
          {
            name: 'Intelligent workflow automation',
            tag: 'Busywork is none of your business.',
            problem: 'Handoffs between people and systems are where the hours disappear.',
            work: 'Automations that read, decide and route, and that know when to stop and ask.',
          },
          {
            name: 'API orchestration and integrations',
            tag: 'Everything connected. Nothing exposed.',
            problem: 'The answer lives across five systems that do not talk to each other.',
            work: 'An integration layer that lets models read and act across your stack through controlled, logged interfaces.',
          },
        ],
      },
      {
        name: 'Knowledge',
        items: [
          {
            name: 'Retrieval-augmented generation (RAG)',
            tag: 'Answers with receipts.',
            problem: 'People need answers from your documents, not from the internet at large.',
            work: 'Retrieval pipelines that ground every answer in your own sources, respect permissions and show citations.',
          },
          {
            name: 'Enterprise knowledge assistants',
            tag: 'Institutional memory, on call.',
            problem: 'Expertise is locked in documents, inboxes and three senior people.',
            work: 'Assistants over policies, contracts, manuals and history that answer in context and admit what they do not know.',
          },
        ],
      },
      {
        name: 'Data and models',
        items: [
          {
            name: 'Machine learning engineering',
            tag: 'The right model, not the loud one.',
            problem: 'Some problems are prediction problems, and a language model is the wrong tool.',
            work: 'Forecasting, classification and ranking models trained on your data, deployed and retrained on a schedule.',
          },
          {
            name: 'Data engineering and intelligent pipelines',
            tag: 'Pipelines, not pipe dreams.',
            problem: 'A model is only as good as what reaches it.',
            work: 'Pipelines that collect, clean, enrich and deliver data on time, with quality checks that fail loudly.',
          },
        ],
      },
      {
        name: 'Platform',
        items: [
          {
            name: 'AI infrastructure and deployment',
            tag: 'Boring on purpose.',
            problem: 'It works on a laptop. It needs to work at nine on a Monday.',
            work: 'Environments, model serving, secrets and release pipelines sized for your load, your budget and your compliance rules.',
          },
          {
            name: 'Evaluation, monitoring and optimisation',
            tag: 'The proof is in production.',
            problem: 'Nobody can say whether last week\u2019s change made things better or worse.',
            work: 'Evaluation sets, tracing, cost and latency dashboards, and a loop that turns failures into fixes.',
          },
        ],
      },
    ],
  },

  /** Fig. 2: one request through a retrieval system, step by step. */
  trace: {
    id: 'trace',
    label: 'Request trace',
    title: 'One request.',
    aside: 'Every step accounted for.',
    intro:
      'Follow a single question through a retrieval system. Each stop shows what happens and what is written to the log.',
    caption: 'Fig. 2. Request trace. An illustrative example: the question and the log values are not measurements.',
    logLabel: 'Log',
    prev: 'Previous step',
    next: 'Next step',
    replay: 'Replay',
    steps: [
      { id: 'ask', name: 'Ask', event: 'A user asks what the refund policy is for annual plans.', detail: 'The request arrives with the user\u2019s identity and permissions attached.', log: 'request.received  user, role, timestamp' },
      { id: 'check', name: 'Check', event: 'Input guardrails run.', detail: 'The question is screened for restricted topics and stripped of anything it should not carry.', log: 'guardrail.input  passed' },
      { id: 'retrieve', name: 'Retrieve', event: 'The knowledge store is searched.', detail: 'The system finds candidate passages, drops what this user may not see and ranks the rest.', log: 'retrieval  4 passages, 2 sources' },
      { id: 'generate', name: 'Generate', event: 'The model drafts an answer from those passages only.', detail: 'The prompt, the model and its version are fixed and recorded. The answer has to cite what it used.', log: 'model.call  model, tokens, latency, cost' },
      { id: 'verify', name: 'Verify', event: 'Output guardrails run.', detail: 'Citations are checked against the retrieved passages. An answer with no source is not sent.', log: 'guardrail.output  grounded' },
      { id: 'answer', name: 'Answer', event: 'The user gets the answer, with its sources.', detail: 'If confidence is low, the system says so and offers a person instead.', log: 'response.sent  2 citations' },
      { id: 'learn', name: 'Learn', event: 'The trace joins the evaluation set.', detail: 'Feedback and failures become test cases, so the same mistake is caught before the next release.', log: 'eval.sample  queued' },
    ],
  },

  delivery: {
    id: 'delivery',
    label: 'Delivery',
    title: 'No big bang.',
    aside: 'Five small ones.',
    steps: [
      { name: 'Prove', body: 'A thin slice against real data, built to find out what is hard. If the idea does not survive this, you have saved the budget.' },
      { name: 'Evaluate', body: 'We write the test set before we scale the system. Quality becomes a number everyone can see.' },
      { name: 'Harden', body: 'Permissions, fallbacks, cost limits and logging. The unglamorous work that makes a system safe to depend on.' },
      { name: 'Release', body: 'A staged rollout to real users, with a person in the loop until the numbers say otherwise.' },
      { name: 'Operate', body: 'Monitoring, review and tuning. Models change, data drifts and usage grows. The system keeps up.' },
    ],
  },

  closing: {
    title: 'Bring the brief.',
    aside: 'We will bring the build.',
    body: 'If you already know what you need built, say so. If you only know what hurts, that is enough to start.',
    actions: [cta.build, cta.strategy],
  },
} as const;
