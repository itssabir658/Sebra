import { contact } from '@/content/contact';
import type { IntakeData } from '@/lib/intakeSchema';

/**
 * Diagnostic Intake dispatch (§4.4). Server-only: reads secrets from the environment
 * and is imported by the route handler alone.
 *
 * - RESEND_API_KEY + INTAKE_TO_EMAIL set: email through Resend from a sebra.in sender,
 *   reply-to the submitter.
 * - INTAKE_WEBHOOK_URL set: also POST the JSON record there. A webhook failure never
 *   fails the request.
 * - Neither delivered anything: dry run. The record is logged with an
 *   `[intake:dry-run]` prefix and the caller is told, so the form never claims a
 *   delivery that did not happen.
 */
export type IntakeMode = 'email' | 'webhook' | 'dry-run';

const RESEND_ENDPOINT = 'https://api.resend.com/emails';
const TIMEOUT_MS = 10_000;

const label = <T extends { id: string; label: string }>(items: readonly T[], id: string) => items.find((i) => i.id === id)?.label ?? id;

function formatEmail(data: IntakeData, receivedAt: string) {
  const { intake } = contact;
  return [
    `Friction: ${data.friction.map((f) => label(intake.friction, f)).join(', ')}`,
    `Engagement: ${label(intake.needs, data.need)}`,
    `Systems: ${data.domains.length ? data.domains.map((d) => `${d} ${label(intake.domains, d)}`).join(', ') : 'not specified'}`,
    '',
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Company: ${data.company || 'not given'}`,
    '',
    'Context:',
    data.context,
    '',
    `Received: ${receivedAt}`,
  ].join('\n');
}

async function sendEmail(data: IntakeData, receivedAt: string, key: string, to: string) {
  const from = process.env.INTAKE_FROM_EMAIL || 'intake@sebra.in';
  const res = await fetch(RESEND_ENDPOINT, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: `SEBRA Intake <${from}>`,
      to: [to],
      reply_to: data.email,
      subject: `Intake: ${data.name}${data.company ? `, ${data.company}` : ''}`,
      text: formatEmail(data, receivedAt),
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Resend responded ${res.status}`);
}

async function postWebhook(url: string, record: unknown) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(record),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
}

/** Delivers one brief and reports how. Throws only when a configured channel failed and nothing else delivered. */
export async function dispatchIntake(data: IntakeData): Promise<IntakeMode> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.INTAKE_TO_EMAIL;
  const hook = process.env.INTAKE_WEBHOOK_URL;
  const receivedAt = new Date().toISOString();
  const record = { ...data, receivedAt };

  const [email, webhook] = await Promise.allSettled([
    key && to ? sendEmail(data, receivedAt, key, to) : Promise.reject(new Error('email not configured')),
    hook ? postWebhook(hook, record) : Promise.reject(new Error('webhook not configured')),
  ]);

  // Log failures of channels that were configured. Messages carry a status code only, never the payload.
  if (key && to && email.status === 'rejected') console.error('[intake] email failed:', String(email.reason));
  if (hook && webhook.status === 'rejected') console.error('[intake] webhook failed:', String(webhook.reason));

  if (email.status === 'fulfilled') return 'email';
  if (webhook.status === 'fulfilled') return 'webhook';
  if (key && to) throw new Error('intake delivery failed');

  console.log('[intake:dry-run]', JSON.stringify(record));
  return 'dry-run';
}
