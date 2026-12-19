'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Figure } from '@/components/ui/Figure';
import { Button } from '@/components/ui/Button';
import { REDUCED_MOTION_QUERY } from '@/hooks/useReducedMotion';

interface Step {
  id: string;
  name: string;
  event: string;
  detail: string;
  log: string;
}

interface Props {
  steps: readonly Step[];
  caption: string;
  logLabel: string;
  prev: string;
  next: string;
  replay: string;
}

const STEP_MS = 1900;

/**
 * Fig. "request trace": one request followed through a retrieval system. The log on
 * the right fills as the request advances, so the figure shows the claim it makes:
 * every step leaves a record. It plays through once when it first comes into view;
 * touching any control hands it over to the reader.
 */
export function TraceFigure({ steps, caption, logLabel, prev, next, replay }: Props) {
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef<number | null>(null);
  const index = useRef(0);
  const played = useRef(false);
  const last = steps.length - 1;

  const stop = useCallback(() => {
    if (timer.current !== null) window.clearInterval(timer.current);
    timer.current = null;
  }, []);

  const go = useCallback(
    (i: number) => {
      index.current = Math.max(0, Math.min(last, i));
      setActive(index.current);
    },
    [last],
  );

  const play = useCallback(() => {
    stop();
    go(0);
    timer.current = window.setInterval(() => {
      if (index.current >= last) stop();
      else go(index.current + 1);
    }, STEP_MS);
  }, [go, last, stop]);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || played.current) return;
        played.current = true;
        play();
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      stop();
    };
  }, [play, stop]);

  const manual = (i: number) => {
    played.current = true;
    stop();
    go(i);
  };

  const step = steps[active];

  return (
    <Figure caption={caption}>
      <div ref={root} className="p-5 md:p-8 lg:p-10">
        {/* Track */}
        <div className="relative">
          <div aria-hidden className="absolute top-[21px] h-px bg-hairline-strong" style={{ left: `${50 / steps.length}%`, right: `${50 / steps.length}%` }}>
            <div className="h-px origin-left bg-ink transition-transform duration-[900ms] ease-[var(--ease-expo)]" style={{ transform: `scaleX(${active / last})` }} />
          </div>
          <ol className="relative grid" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
            {steps.map((s, i) => {
              const on = i === active;
              const done = i < active;
              return (
                <li key={s.id} className="flex justify-center">
                  <button
                    type="button"
                    aria-current={on ? 'step' : undefined}
                    aria-label={`Step ${i + 1}: ${s.name}`}
                    data-cursor="select"
                    onClick={() => manual(i)}
                    className="group pointer-events-auto flex min-w-11 flex-col items-center gap-3"
                  >
                    <span className="flex size-[43px] items-center justify-center">
                      <span
                        className={`block size-[11px] border transition-colors duration-[180ms] ${on ? 'border-signal bg-signal' : done ? 'border-ink bg-ink' : 'border-hairline-bright bg-plate group-hover:border-ink'}`}
                      />
                    </span>
                    <span className={`mono text-mono-xs max-md:hidden ${on ? 'text-ink' : 'text-slate'}`}>{s.name}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-7 grid gap-x-10 gap-y-7 border-t border-hairline-strong pt-7 lg:mt-9 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)] lg:pt-9">
          <div aria-live="polite" className="lg:min-h-[13.5rem]">
            <p className="mono text-mono-xs text-slate tabular-nums">
              <span className="text-ink">{String(active + 1).padStart(2, '0')}</span>
              {` / ${String(steps.length).padStart(2, '0')}  ${step.name}`}
            </p>
            <h3 className="heading-3 mt-4 max-w-[24ch]">{step.event}</h3>
            <p className="mt-4 max-w-[46ch] text-mist">{step.detail}</p>
          </div>
          <div className="border border-hairline-strong bg-sheet p-4">
            <p className="mono mb-3 text-mono-xs text-slate">{logLabel}</p>
            <ol className="mono-plain min-h-[11.5rem] space-y-1.5 text-[12px] leading-[1.45]">
              {steps.slice(0, active + 1).map((s, i) => (
                <li key={s.id} className={`flex gap-3 ${i === active ? 'text-ink' : 'text-slate'}`}>
                  <span aria-hidden className="shrink-0 tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                  <span className="min-w-0 break-words whitespace-pre-wrap">{s.log}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap gap-2">
          <Button variant="line" size="sm" onClick={() => manual(active - 1)} disabled={active === 0} aria-label={prev}>
            PREV
          </Button>
          <Button variant="line" size="sm" onClick={() => manual(active + 1)} disabled={active === last} aria-label={next}>
            NEXT
          </Button>
          <Button
            variant="line"
            size="sm"
            onClick={() => {
              played.current = true;
              play();
            }}
          >
            {replay}
          </Button>
        </div>
      </div>
    </Figure>
  );
}
