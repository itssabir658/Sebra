import { dispatchIntake } from '@/lib/intake';
import { validateIntake } from '@/lib/intakeSchema';

/**
 * POST /api/intake (§4.4). Runs on the Node.js runtime (the default; Cache Components
 * does not take a `runtime` export). Validates server-side, then emails through Resend
 * and/or posts to the webhook, or records a dry run when neither is configured.
 */
const MAX_BYTES = 16_384;

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(request: Request) {
  const raw = await request.text().catch(() => '');
  if (!raw || raw.length > MAX_BYTES) return json({ ok: false, error: 'invalid' }, raw ? 413 : 400);

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: 'invalid' }, 400);
  }

  const result = validateIntake(body);
  if (!result.ok) return json({ ok: false, error: 'invalid', fields: result.errors }, 422);
  // A filled honeypot is a bot. Refuse it rather than pretend it was delivered.
  if (result.honeypot) return json({ ok: false, error: 'rejected' }, 422);

  try {
    const mode = await dispatchIntake(result.data);
    return json({ ok: true, mode });
  } catch {
    return json({ ok: false, error: 'delivery' }, 502);
  }
}
