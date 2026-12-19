'use client';
import { useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { Pip } from '@/components/ui/HairlineButton';
import { contact, type FrictionId, type NeedId } from '@/content/contact';
import { site } from '@/content/site';
import { HONEYPOT, LIMITS, validateIntake, type IntakeErrors, type IntakeField } from '@/lib/intakeSchema';
import type { IntakeMode } from '@/lib/intake';
import { sebraStore, useSebra } from '@/store/sebra';
import type { PillarId } from '@/types/sebra';

const { intake } = contact;
const STEPS = intake.steps;
const STAGE_MS = 320;

type Status = 'idle' | 'sending' | 'done' | 'error';
type Fields = { name: string; email: string; company: string; context: string; [HONEYPOT]: string };

const EMPTY: Fields = { name: '', email: '', company: '', context: '', [HONEYPOT]: '' };
const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));
const toggle = <T,>(list: T[], value: T) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

/** `?intent=` on the contact link preselects the engagement (site.ts → cta). */
const NEED_FOR_INTENT: Record<string, NeedId> = { strategy: 'strategy', build: 'engineering' };

/** A selectable key: a native checkbox or radio inside its label, drawn as hardware. */
function Key({ type, name, value, checked, onChange, label, line }: {
  type: 'checkbox' | 'radio';
  name: string;
  value: string;
  checked: boolean;
  onChange: () => void;
  label: string;
  line?: string;
}) {
  return (
    <label
      data-magnetic
      className={`pointer-events-auto flex cursor-pointer flex-col justify-between gap-3 border p-4 transition-colors duration-[180ms] has-focus-visible:outline has-focus-visible:outline-1 has-focus-visible:outline-offset-3 has-focus-visible:outline-signal ${
        line ? 'min-h-[6.25rem]' : 'min-h-12 justify-center'
      } ${checked ? 'border-ink bg-sheet text-ink' : 'border-hairline-strong text-mist hover:border-hairline-bright hover:text-ink'}`}
    >
      <input type={type} name={name} value={value} checked={checked} onChange={onChange} className="sr-only" />
      <span className="mono flex items-center gap-2 text-mono-sm">
        <Pip active={checked} />
        {label}
      </span>
      {line ? <span className="text-small leading-snug text-mist">{line}</span> : null}
    </label>
  );
}

/** Underlined terminal field with its label above and its error below. */
function Field({ id, label, error, optional, children }: { id: string; label: string; error?: string; optional?: boolean; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mono flex justify-between gap-4 text-mono-xs text-slate">
        <span>{label}</span>
        {optional ? <span>{intake.optional}</span> : null}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-small text-ink">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** The order the fields appear in, for moving focus to the first one that needs correcting. */
const FIELD_ORDER: IntakeField[] = ['friction', 'need', 'domains', 'name', 'email', 'company', 'context'];

const inputClass =
  'mono-plain pointer-events-auto mt-1 block w-full scroll-mt-24 border-b border-hairline-bright bg-transparent py-2.5 text-[16px] text-ink placeholder:text-slate focus:border-ink focus:outline-none';

/**
 * Diagnostic Intake terminal (§4.4): three keyboard-first steps, then a staged
 * transmission readout while the brief is posted to /api/intake. The brief being
 * composed is echoed back on the right, so what will be sent is always in view.
 *
 * Native form controls throughout; Enter advances. The confirmation reports what
 * the server actually did, including a dry run.
 */
export function IntakeTerminal() {
  const uid = useId();
  const [step, setStep] = useState(0);
  const [friction, setFriction] = useState<FrictionId[]>([]);
  // The engagement a call to action asked for (`?intent=`) stands until the visitor chooses one.
  const query = useSebra((s) => s.routeQuery);
  const [chosen, setNeed] = useState<NeedId | null>(null);
  const need = chosen ?? NEED_FOR_INTENT[new URLSearchParams(query).get('intent') ?? ''] ?? null;
  const [domains, setDomains] = useState<PillarId[]>([]);
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<IntakeErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [stage, setStage] = useState(0);
  const [mode, setMode] = useState<IntakeMode | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const statusRef = useRef<Status>('idle');
  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const reset = () => {
    setStep(0);
    setFriction([]);
    setNeed(null);
    setDomains([]);
    setFields(EMPTY);
    setErrors({});
    setStatus('idle');
    setStage(0);
    setMode(null);
    setFailure(null);
  };

  // A route that is hidden after a successful dispatch comes back as a fresh form.
  useLayoutEffect(
    () => () => {
      if (statusRef.current === 'done') reset();
    },
    [],
  );

  // Move focus to the step heading when the step (or the outcome) changes.
  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus({ preventScroll: true });
  }, [step, status]);

  const set = (key: keyof Fields) => (e: { target: { value: string } }) => setFields((f) => ({ ...f, [key]: e.target.value }));

  const payload = { friction, need, domains, ...fields };

  const messages = intake.errors;
  const stepErrors = (): IntakeErrors => {
    const result = validateIntake(payload);
    const all = result.ok ? {} : result.errors;
    const keys: (keyof IntakeErrors)[] = step === 0 ? ['friction'] : step === 1 ? ['need'] : ['name', 'email', 'context'];
    return Object.fromEntries(keys.filter((k) => all[k]).map((k) => [k, messages[k as keyof typeof messages]]));
  };

  const dispatch = async () => {
    setStatus('sending');
    setStage(0);
    setFailure(null);
    const staged = (async () => {
      for (let i = 1; i <= 2; i++) {
        await wait(STAGE_MS);
        setStage(i);
      }
      await wait(STAGE_MS);
    })();

    let delivered: IntakeMode | null = null;
    let problem: string | null = null;
    try {
      const res = await fetch('/api/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = (await res.json().catch(() => null)) as { ok?: boolean; mode?: IntakeMode } | null;
      if (res.ok && body?.ok && body.mode) delivered = body.mode;
      else problem = messages.server;
    } catch {
      problem = messages.network;
    }
    await staged;

    if (delivered) {
      setStage(3);
      setMode(delivered);
      setStatus('done');
      sebraStore.getState().markDispatched(); // store transition fires lock() (§3.3)
    } else {
      setFailure(problem);
      setStatus('error');
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;
    const found = stepErrors();
    setErrors(found);
    const first = FIELD_ORDER.find((k) => k in found);
    if (first) {
      // Put the keyboard on the first thing to correct, once its message is on the page.
      const form = e.currentTarget as HTMLFormElement;
      requestAnimationFrame(() => form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus());
      return;
    }
    moved.current = true;
    if (step < STEPS.length - 1) setStep(step + 1);
    else void dispatch();
  };

  const back = () => {
    moved.current = true;
    setErrors({});
    setFailure(null);
    setStatus('idle');
    setStep((s) => Math.max(0, s - 1));
  };

  const current = STEPS[step];
  const sending = status === 'sending';
  const done = status === 'done';
  const firstError = Object.values(errors)[0];
  const id = (name: string) => `${uid}-${name}`;

  const brief: [string, string][] = [
    ['Friction', friction.map((f) => intake.friction.find((o) => o.id === f)?.label).join(', ')],
    ['Engagement', intake.needs.find((o) => o.id === need)?.label ?? ''],
    ['Systems', domains.slice().sort().join(', ')],
    ['Name', fields.name.trim()],
    ['Email', fields.email.trim()],
    ['Company', fields.company.trim()],
  ];

  return (
    <div data-intake data-reveal="fade" className="border border-hairline-strong bg-plate">
      {/* Status bar */}
      <div className="mono flex items-center justify-between gap-4 border-b border-hairline-strong px-5 py-3 text-mono-xs text-slate md:px-8">
        <span className="whitespace-nowrap">{intake.title}</span>
        <span className="flex items-center gap-3 whitespace-nowrap">
          <span className="tabular-nums">
            <span className="max-sm:sr-only">{`${intake.stepLabel} `}</span>
            <span className="text-ink">{String(step + 1).padStart(2, '0')}</span>
            {` / ${String(STEPS.length).padStart(2, '0')}`}
          </span>
          <span aria-hidden className="flex gap-1.5">
            {STEPS.map((s, i) => (
              <span key={s.id} className={`h-[5px] w-4 ${done || i < step ? 'bg-ink' : i === step ? 'bg-signal' : 'bg-hairline-strong'}`} />
            ))}
          </span>
        </span>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        {done ? (
          <div data-intake-done className="p-5 md:p-8 lg:p-10">
            <h3 ref={heading} tabIndex={-1} className="heading-3 outline-none">
              {intake.success.title}
            </h3>
            <p role="status" className="mt-4 max-w-[44ch] text-mist">
              {mode === 'dry-run' ? (
                intake.success.dryRun
              ) : (
                <>
                  {`${intake.success.body} `}
                  <span className="mono-plain text-[0.9em] text-ink">{fields.email.trim()}</span>.
                </>
              )}
            </p>
            <div className="mt-8">
              <Button
                variant="line"
                onClick={() => {
                  moved.current = true;
                  reset();
                }}
              >
                {intake.again}
              </Button>
            </div>
          </div>
        ) : (
          <form noValidate onSubmit={onSubmit} className="@container p-5 md:p-8 lg:p-10">
            <p className="mono text-mono-xs text-mist">{current.name}</p>
            <h3 ref={heading} tabIndex={-1} className="heading-3 mt-3 outline-none">
              {current.question}
            </h3>
            <p className="mt-2 text-mist">{current.hint}</p>

            <div className="mt-8">
              {step === 0 ? (
                <fieldset>
                  <legend className="sr-only">{current.question}</legend>
                  <div className="grid gap-3 @[26rem]:grid-cols-3">
                    {intake.friction.map((o) => (
                      <Key
                        key={o.id}
                        type="checkbox"
                        name="friction"
                        value={o.id}
                        label={o.label}
                        line={o.line}
                        checked={friction.includes(o.id)}
                        onChange={() => setFriction((f) => toggle(f, o.id))}
                      />
                    ))}
                  </div>
                </fieldset>
              ) : null}

              {step === 1 ? (
                <>
                  <fieldset>
                    <legend className="sr-only">{current.question}</legend>
                    <div className="grid gap-3 @[26rem]:grid-cols-2">
                      {intake.needs.map((o) => (
                        <Key key={o.id} type="radio" name="need" value={o.id} label={o.label} line={o.line} checked={need === o.id} onChange={() => setNeed(o.id)} />
                      ))}
                    </div>
                  </fieldset>
                  <fieldset className="mt-8">
                    <legend className="mono mb-3 flex w-full justify-between gap-4 text-mono-xs text-slate">
                      <span>{intake.domainsLabel}</span>
                      <span>{intake.optional}</span>
                    </legend>
                    <div className="grid gap-2 @[26rem]:grid-cols-2">
                      {intake.domains.map((o) => (
                        <Key
                          key={o.id}
                          type="checkbox"
                          name="domains"
                          value={o.id}
                          label={`${o.id} ${o.label}`}
                          checked={domains.includes(o.id)}
                          onChange={() => setDomains((d) => toggle(d, o.id))}
                        />
                      ))}
                    </div>
                  </fieldset>
                </>
              ) : null}

              {step === 2 ? (
                <div className="grid gap-x-8 gap-y-7 @[26rem]:grid-cols-2">
                  <Field id={id('name')} label={intake.fields.name.label} error={errors.name}>
                    <input
                      id={id('name')}
                      name="name"
                      autoComplete="name"
                      required
                      maxLength={LIMITS.name}
                      value={fields.name}
                      onChange={set('name')}
                      placeholder={intake.fields.name.placeholder}
                      aria-invalid={errors.name ? true : undefined}
                      aria-describedby={errors.name ? `${id('name')}-error` : undefined}
                      className={inputClass}
                    />
                  </Field>
                  <Field id={id('email')} label={intake.fields.email.label} error={errors.email}>
                    <input
                      id={id('email')}
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      spellCheck={false}
                      required
                      maxLength={LIMITS.email}
                      value={fields.email}
                      onChange={set('email')}
                      placeholder={intake.fields.email.placeholder}
                      aria-invalid={errors.email ? true : undefined}
                      aria-describedby={errors.email ? `${id('email')}-error` : undefined}
                      className={inputClass}
                    />
                  </Field>
                  <div className="@[26rem]:col-span-2">
                    <Field id={id('company')} label={intake.fields.company.label} optional>
                      <input
                        id={id('company')}
                        name="company"
                        autoComplete="organization"
                        maxLength={LIMITS.company}
                        value={fields.company}
                        onChange={set('company')}
                        placeholder={intake.fields.company.placeholder}
                        className={inputClass}
                      />
                    </Field>
                  </div>
                  <div className="@[26rem]:col-span-2">
                    <Field id={id('context')} label={intake.fields.context.label} error={errors.context}>
                      <textarea
                        id={id('context')}
                        name="context"
                        rows={3}
                        required
                        maxLength={LIMITS.context}
                        value={fields.context}
                        onChange={set('context')}
                        placeholder={intake.fields.context.placeholder}
                        aria-invalid={errors.context ? true : undefined}
                        aria-describedby={errors.context ? `${id('context')}-error` : undefined}
                        className={`${inputClass} resize-y`}
                      />
                    </Field>
                  </div>
                  {/* Honeypot: off-screen, out of the tab order and hidden from assistive tech. */}
                  <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
                    <label htmlFor={id(HONEYPOT)}>{intake.fields.website.label}</label>
                    <input id={id(HONEYPOT)} name={HONEYPOT} tabIndex={-1} autoComplete="off" value={fields[HONEYPOT]} onChange={set(HONEYPOT)} />
                  </div>
                </div>
              ) : null}
            </div>

            <p role="alert" className="mt-5 min-h-[1.6em] text-small text-ink">
              {step < 2 ? firstError : failure}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              {step > 0 ? (
                <Button variant="line" onClick={back} disabled={sending}>
                  {intake.back}
                </Button>
              ) : null}
              <Button type="submit" disabled={sending}>
                {step < STEPS.length - 1 ? intake.next : intake.dispatch}
              </Button>
            </div>
          </form>
        )}

        {/* The brief so far, and the transmission readout while it is sent. */}
        <aside aria-label={intake.summaryLabel} className={`border-t border-hairline-strong p-5 md:p-8 lg:border-t-0 lg:border-l lg:p-10 ${step < 2 && !done ? 'max-lg:hidden' : ''}`}>
          <p className="mono text-mono-xs text-slate">{intake.summaryLabel}</p>
          <dl className="mono-plain mt-4 space-y-2 text-[12px]">
            {brief.map(([key, value]) => (
              <div key={key} className="grid grid-cols-[6.5rem_1fr] gap-3">
                <dt className="text-slate uppercase">{key}</dt>
                <dd className={`min-w-0 break-words ${value ? 'text-ink' : 'text-slate'}`}>{value || '.....'}</dd>
              </div>
            ))}
          </dl>
          {sending || done ? (
            <ol aria-hidden data-intake-readout className="mono mt-8 space-y-1.5 border-t border-hairline-strong pt-5 text-mono-xs">
              {intake.transmission.slice(0, stage + 1).map((label, i) => (
                <li key={label} className={`flex items-center gap-2 ${i === stage ? 'text-ink' : 'text-slate'}`}>
                  <Pip active={i === stage && !done} />
                  {label}
                </li>
              ))}
            </ol>
          ) : null}
          {site.contactEmail ? (
            <p className="mt-8 border-t border-hairline-strong pt-5 text-small text-mist">
              {`${contact.notes.emailLabel} `}
              <a href={`mailto:${site.contactEmail}`} className="link-rule pointer-events-auto text-ink">
                {site.contactEmail}
              </a>
            </p>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
