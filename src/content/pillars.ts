import type { PillarId } from '@/types/sebra';

export interface PillarCard {
  id: string;
  title: string;
  body: string;
  spec: string[];
}

export interface Pillar {
  id: PillarId;
  title: string;
  short: string;
  summary: string;
  /** Capability nodes in the constellation (6–14). */
  capabilities: string[];
  cards: PillarCard[];
}

/** Canonical pillar data (§4.3). Order is the rail order. */
export const pillars: Pillar[] = [
  {
    id: '01',
    title: 'Applied AI & Automation',
    short: 'Applied AI',
    summary:
      'Language models, agents and workflow automation wired into the systems you already run, so repetitive decisions and handoffs stop consuming people.',
    capabilities: ['LLM agents', 'Document intake', 'Classification', 'Retrieval', 'Workflow orchestration', 'Evaluation harnesses', 'Human-in-the-loop review', 'Voice & chat ops'],
    cards: [
      { id: '01-1', title: 'Agentic workflows', body: 'Multi-step agents that read, decide and act across your tools, with every action logged and reversible.', spec: ['TOOL USE', 'AUDIT LOG', 'APPROVAL GATES'] },
      { id: '01-2', title: 'Document intelligence', body: 'Invoices, contracts and forms parsed into structured data and routed without manual re-keying.', spec: ['EXTRACTION', 'VALIDATION', 'ROUTING'] },
      { id: '01-3', title: 'Knowledge retrieval', body: 'Search and answer over internal documentation with citations, permissions and freshness controls.', spec: ['RAG', 'ACCESS CONTROL', 'CITATIONS'] },
      { id: '01-4', title: 'Evaluation & guardrails', body: 'Test suites that measure model behaviour before and after every change, so automation stays trustworthy.', spec: ['REGRESSION EVALS', 'RED-TEAMING', 'MONITORING'] },
    ],
  },
  {
    id: '02',
    title: 'Custom Software & Web',
    short: 'Software & Web',
    summary:
      'Internal tools, platforms and high-craft websites engineered to remove the workarounds that slow a team down.',
    capabilities: ['Internal tools', 'Web platforms', 'APIs & integrations', 'Data pipelines', 'Design systems', 'Performance engineering', 'Cloud infrastructure', 'Mobile surfaces', 'Interactive 3D'],
    cards: [
      { id: '02-1', title: 'Internal platforms', body: 'Purpose-built admin and operations software that replaces spreadsheets and copy-paste processes.', spec: ['ROLE-BASED ACCESS', 'AUDIT TRAIL', 'REPORTING'] },
      { id: '02-2', title: 'Integration layer', body: 'APIs and sync services that connect the systems your team currently bridges by hand.', spec: ['REST / WEBHOOKS', 'QUEUES', 'RETRIES'] },
      { id: '02-3', title: 'Web engineering', body: 'Fast, accessible, interactive websites with real-time 3D where it carries meaning.', spec: ['NEXT.JS', 'WEBGL', 'CORE WEB VITALS'] },
    ],
  },
  {
    id: '03',
    title: 'Commerce & Ops',
    short: 'Commerce & Ops',
    summary:
      'Storefronts, catalog operations and fulfilment logic engineered so revenue scales without headcount scaling with it.',
    capabilities: ['Storefront builds', 'Catalog automation', 'Order routing', 'Inventory sync', 'Marketplace feeds', 'Pricing rules', 'Returns flows'],
    cards: [
      { id: '03-1', title: 'Storefront engineering', body: 'Headless or theme-based commerce builds tuned for conversion and maintainability.', spec: ['HEADLESS', 'CHECKOUT', 'ANALYTICS'] },
      { id: '03-2', title: 'Catalog operations', body: 'Product data enrichment, feeds and multi-channel publishing handled by systems, not people.', spec: ['PIM', 'FEEDS', 'MULTI-CHANNEL'] },
      { id: '03-3', title: 'Fulfilment logic', body: 'Order routing, inventory sync and exception handling that keeps operations quiet as volume grows.', spec: ['ROUTING', 'SYNC', 'EXCEPTIONS'] },
    ],
  },
  {
    id: '04',
    title: 'Spatial & PropTech',
    short: 'Spatial & PropTech',
    summary:
      'Spatial data, digital twins and property technology that make physical assets measurable, navigable and easier to operate.',
    capabilities: ['Digital twins', 'Floor-plan pipelines', 'Spatial analytics', '3D walkthroughs', 'Asset registers', 'Leasing workflows'],
    cards: [
      { id: '04-1', title: 'Digital twins', body: 'Navigable 3D models of buildings and sites connected to live operational data.', spec: ['3D', 'IOT DATA', 'WEB VIEWER'] },
      { id: '04-2', title: 'Property operations', body: 'Leasing, maintenance and asset workflows unified into one operational record.', spec: ['ASSET REGISTER', 'WORK ORDERS', 'LEASING'] },
      { id: '04-3', title: 'Spatial analytics', body: 'Occupancy, utilisation and layout analysis that turns space into a measurable input.', spec: ['OCCUPANCY', 'HEATMAPS', 'PLANNING'] },
    ],
  },
  {
    id: '05',
    title: 'Audits & Verification',
    short: 'Audits',
    summary:
      'Independent pre-audit verification of systems, data and processes, so problems are found by us before they are found by someone else.',
    capabilities: ['Systems audit', 'Data integrity checks', 'Process mapping', 'Security review', 'Compliance readiness', 'Cost leakage analysis', 'Remediation plans'],
    cards: [
      { id: '05-1', title: 'Operational audit', body: 'A measured map of where time, capital and manual energy leak across your operation.', spec: ['PROCESS MAP', 'FRICTION INDEX', 'PRIORITIES'] },
      { id: '05-2', title: 'Pre-audit verification', body: 'Systems and data checked against the standard you are about to be held to, before the formal audit.', spec: ['EVIDENCE', 'GAP ANALYSIS', 'REMEDIATION'] },
      { id: '05-3', title: 'Technical due diligence', body: 'Architecture, code and security review for acquisitions, investments and vendor selection.', spec: ['ARCHITECTURE', 'SECURITY', 'RISK REGISTER'] },
    ],
  },
];

export const pillarById = (id: PillarId) => pillars.find((p) => p.id === id)!;

export const systemsCopy = {
  kicker: 'SHEET 04 // SYSTEMS',
  intro: 'Five systems. Select a cluster to enter it.',
  toggles: {
    read: 'READ INDEX',
    constellation: 'CONSTELLATION',
    blueprint: 'BLUEPRINT MODE',
    exit: 'EXIT BLUEPRINT',
    back: 'BACK',
  },
  /** The last thing on the runway: where to go once the five systems have been read. */
  closing: {
    kicker: '04 // END OF RUNWAY',
    title: 'End of the runway.',
    aside: 'A good place to take off.',
    body: 'Whichever of the five your problem sits in, the first step is the same: tell us where the friction is.',
  },
} as const;
