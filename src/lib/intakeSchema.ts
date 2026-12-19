import { FRICTION, NEEDS, type FrictionId, type NeedId } from '@/content/contact';
import type { PillarId } from '@/types/sebra';

/**
 * Diagnostic Intake payload (§4.4): the wire format of POST /api/intake and the one
 * validator for it. Pure and dependency-free, so the terminal and the route handler
 * run exactly the same checks; the server never trusts the client's.
 */
export interface IntakeData {
  friction: FrictionId[];
  need: NeedId;
  domains: PillarId[];
  name: string;
  email: string;
  company: string;
  context: string;
}

export type IntakeField = keyof IntakeData;
export type IntakeErrors = Partial<Record<IntakeField, string>>;

export const LIMITS = { name: 120, email: 254, company: 160, context: 1200 } as const;
/** Name of the honeypot field. Hidden from people; a value means a bot filled the form. */
export const HONEYPOT = 'website';

const PILLARS: PillarId[] = ['01', '02', '03', '04', '05'];
const EMAIL = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/;

const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
/** One line: control characters and runs of whitespace collapse to a single space. */
const line = (v: unknown, max: number) =>
  (typeof v === 'string' ? v : '')
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
/** Free text: keeps line breaks, drops other control characters. */
const text = (v: unknown, max: number) =>
  (typeof v === 'string' ? v : '')
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, ' ')
    .trim()
    .slice(0, max);

export type IntakeResult = { ok: true; data: IntakeData; honeypot: boolean } | { ok: false; errors: IntakeErrors };

export function validateIntake(input: unknown): IntakeResult {
  const src = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const friction = [...new Set(list(src.friction))].filter((v): v is FrictionId => FRICTION.includes(v as FrictionId));
  const need = NEEDS.includes(src.need as NeedId) ? (src.need as NeedId) : null;
  const domains = [...new Set(list(src.domains))].filter((v): v is PillarId => PILLARS.includes(v as PillarId));
  const name = line(src.name, LIMITS.name);
  const email = line(src.email, LIMITS.email);
  const company = line(src.company, LIMITS.company);
  const context = text(src.context, LIMITS.context);

  const errors: IntakeErrors = {};
  if (friction.length === 0) errors.friction = 'required';
  if (!need) errors.need = 'required';
  if (!name) errors.name = 'required';
  if (!EMAIL.test(email)) errors.email = 'invalid';
  if (!context) errors.context = 'required';
  if (!need || Object.keys(errors).length) return { ok: false, errors };

  return {
    ok: true,
    data: { friction, need, domains, name, email, company, context },
    honeypot: typeof src[HONEYPOT] === 'string' && src[HONEYPOT].trim() !== '',
  };
}
