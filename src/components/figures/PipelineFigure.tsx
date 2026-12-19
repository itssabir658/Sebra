'use client';
import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { Figure } from '@/components/ui/Figure';
import { Pip } from '@/components/ui/HairlineButton';

interface Stage {
  id: string;
  name: string;
  line: string;
  body: string;
  output: string;
  discipline: string;
}

/**
 * Fig. "strategy to production": four stages on one line, selectable like tabs. The
 * track fills up to the chosen stage, and the bracket underneath shows which
 * discipline owns it, so the figure answers "who does what, in which order".
 */
export function PipelineFigure({ stages, caption, outputLabel }: { stages: readonly Stage[]; caption: string; outputLabel: string }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const uid = useId();
  const stage = stages[active];
  const last = stages.length - 1;

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    let next = active;
    if (dir) next = (active + dir + stages.length) % stages.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = last;
    else return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  // Consecutive stages that share a discipline are bracketed together.
  const spans: { name: string; from: number; to: number }[] = [];
  stages.forEach((s, i) => {
    const prev = spans[spans.length - 1];
    if (prev && prev.name === s.discipline) prev.to = i;
    else spans.push({ name: s.discipline, from: i, to: i });
  });

  return (
    <Figure caption={caption}>
      <div className="p-5 md:p-8 lg:p-10">
        <div className="relative">
          {/* Track: from the first node to the last, filled up to the active stage. */}
          <div aria-hidden className="absolute top-[21px] hidden h-px bg-hairline-strong md:block" style={{ left: `${50 / stages.length}%`, right: `${50 / stages.length}%` }}>
            <div
              className="h-px origin-left bg-ink transition-transform duration-[900ms] ease-[var(--ease-expo)]"
              style={{ transform: `scaleX(${last ? active / last : 0})` }}
            />
          </div>
          <div role="tablist" aria-label="Stages" onKeyDown={onKey} className="relative grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-0">
            {stages.map((s, i) => {
              const on = i === active;
              const done = i < active;
              return (
                <button
                  key={s.id}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`${uid}-tab-${s.id}`}
                  aria-selected={on}
                  aria-controls={`${uid}-panel`}
                  tabIndex={on ? 0 : -1}
                  data-magnetic
                  onClick={() => setActive(i)}
                  className={`pointer-events-auto flex items-center gap-3 border px-3 py-3 text-left transition-colors duration-[180ms] md:flex-col md:gap-4 md:border-0 md:px-2 md:py-0 md:text-center ${on ? 'border-ink' : 'group border-hairline-strong hover:border-hairline-bright'}`}
                >
                  <span className={`flex size-[43px] shrink-0 items-center justify-center border bg-plate transition-colors duration-[180ms] ${on ? 'border-ink' : done ? 'border-hairline-bright group-hover:border-ink' : 'border-hairline-strong group-hover:border-hairline-bright'}`}>
                    <span className={`mono text-mono-xs ${on || done ? 'text-ink' : 'text-slate'}`}>{String(i + 1).padStart(2, '0')}</span>
                  </span>
                  <span className={`mono inline-flex items-center gap-2 text-mono-sm transition-colors duration-[180ms] ${on ? 'text-ink' : 'text-slate group-hover:text-ink'}`}>
                    <Pip active={on} />
                    {s.name}
                  </span>
                </button>
              );
            })}
          </div>
          {/* Discipline brackets */}
          <div aria-hidden className="mt-5 hidden md:grid md:grid-cols-4">
            {spans.map((sp) => (
              <div key={sp.name} className="px-2" style={{ gridColumn: `${sp.from + 1} / ${sp.to + 2}` }}>
                <div className={`h-2 border-x border-b ${active >= sp.from && active <= sp.to ? 'border-hairline-bright' : 'border-hairline-strong'}`} />
                <p className={`mono mt-2 text-center text-mono-xs ${active >= sp.from && active <= sp.to ? 'text-mist' : 'text-slate'}`}>{sp.name}</p>
              </div>
            ))}
          </div>
        </div>

        <div
          role="tabpanel"
          id={`${uid}-panel`}
          aria-labelledby={`${uid}-tab-${stage.id}`}
          tabIndex={0}
          className="mt-8 grid gap-x-10 gap-y-6 border-t border-hairline-strong pt-7 md:mt-10 md:grid-cols-[minmax(0,5fr)_minmax(0,3fr)] md:pt-9"
        >
          <div>
            <p className="mono mb-3 text-mono-xs text-slate md:hidden">{stage.discipline}</p>
            <h3 className="heading-3 max-w-[20ch]">{stage.line}</h3>
            <p className="mt-4 max-w-[48ch] text-mist">{stage.body}</p>
          </div>
          <div className="md:border-l md:border-hairline-strong md:pl-8">
            <p className="mono mb-3 text-mono-xs text-slate">{outputLabel}</p>
            <p className="heading-4">{stage.output}</p>
          </div>
        </div>
      </div>
    </Figure>
  );
}
