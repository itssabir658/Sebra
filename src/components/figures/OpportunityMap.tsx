'use client';
import { useState } from 'react';
import { Figure } from '@/components/ui/Figure';
import { Button } from '@/components/ui/Button';

interface Point {
  id: string;
  label: string;
  short?: string;
  x: number;
  y: number;
  verdict: string;
  note: string;
}

interface Props {
  points: readonly Point[];
  caption: string;
  axisX: string;
  axisY: string;
  low: string;
  high: string;
  quadrants: { tl: string; tr: string; bl: string; br: string };
}

const pct = (v: number) => `${(v * 100).toFixed(1)}%`;

/**
 * Fig. "opportunity map": candidates plotted by value against effort. Selecting a mark
 * drops reference lines to both axes, the way a reading is taken off a chart, and
 * explains the verdict beside it. Every mark is a button, and the stepper underneath
 * reaches all of them in order for keyboard and touch. On a plot too small to label
 * every mark without collisions, only the selected (or hovered) mark is named.
 */
export function OpportunityMap({ points, caption, axisX, axisY, low, high, quadrants }: Props) {
  const [active, setActive] = useState(0);
  const point = points[active];
  const step = (d: number) => setActive((i) => (i + d + points.length) % points.length);

  return (
    <Figure caption={caption}>
      <div className="grid @[52rem]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        {/* Plot */}
        <div className="p-5 pb-4 @2xl:p-8">
          <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2">
            <div className="mono flex items-center justify-between text-mono-xs text-slate [writing-mode:vertical-rl]">
              <span className="rotate-180">{high}</span>
              <span className="rotate-180 text-mist">{axisY}</span>
              <span className="rotate-180">{low}</span>
            </div>
            <div className="@container relative aspect-square border border-hairline-strong @lg:aspect-[5/4] @2xl:aspect-[16/10] @[52rem]:aspect-[5/4]">
              <div aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-hairline-strong" />
              <div aria-hidden className="absolute inset-y-0 left-1/2 w-px bg-hairline-strong" />
              <span aria-hidden className="mono absolute top-2.5 left-3 text-mono-xs text-slate">{quadrants.tl}</span>
              <span aria-hidden className="mono absolute top-2.5 right-3 text-right text-mono-xs text-slate">{quadrants.tr}</span>
              <span aria-hidden className="mono absolute bottom-2.5 left-3 text-mono-xs text-slate">{quadrants.bl}</span>
              <span aria-hidden className="mono absolute right-3 bottom-2.5 text-right text-mono-xs text-slate">{quadrants.br}</span>

              {/* Reference lines from the selected mark to both axes */}
              <div
                aria-hidden
                className="absolute left-0 h-px bg-hairline-bright transition-all duration-[450ms] ease-[var(--ease-expo)]"
                style={{ bottom: pct(point.y), width: pct(point.x) }}
              />
              <div
                aria-hidden
                className="absolute bottom-0 w-px bg-hairline-bright transition-all duration-[450ms] ease-[var(--ease-expo)]"
                style={{ left: pct(point.x), height: pct(point.y) }}
              />

              {points.map((p, i) => {
                const on = i === active;
                const flip = p.x > 0.62;
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={on}
                    aria-label={`${p.label}: ${p.verdict}`}
                    data-cursor="select"
                    onClick={() => setActive(i)}
                    className="group pointer-events-auto absolute flex size-11 -translate-x-1/2 translate-y-1/2 items-center justify-center hover:z-10 focus-visible:z-10"
                    style={{ left: pct(p.x), bottom: pct(p.y) }}
                  >
                    <span className={`block size-[9px] border transition-colors duration-[180ms] ${on ? 'border-signal bg-signal' : 'border-ink bg-plate group-hover:bg-ink'}`} />
                    <span
                      aria-hidden
                      className={`mono absolute top-1/2 -translate-y-1/2 bg-plate px-1 text-mono-xs whitespace-nowrap transition-colors duration-[180ms] ${flip ? 'right-[calc(50%+8px)]' : 'left-[calc(50%+8px)]'} ${on ? 'text-ink' : 'text-slate @max-[25rem]:hidden @max-[25rem]:group-hover:block @max-[25rem]:group-hover:text-ink @max-[25rem]:group-focus-visible:block'}`}
                    >
                      {p.short ?? p.label}
                    </span>
                  </button>
                );
              })}
            </div>
            <span />
            <div className="mono flex justify-between text-mono-xs text-slate">
              <span>{low}</span>
              <span className="text-mist">{axisX}</span>
              <span>{high}</span>
            </div>
          </div>
        </div>

        {/* Reading */}
        <div className="flex flex-col border-t border-hairline-strong p-5 @2xl:p-8 @[52rem]:border-t-0 @[52rem]:border-l">
          <div aria-live="polite" className="flex-1">
            <p className="mono text-mono-xs text-mist">{point.verdict}</p>
            <h3 className="heading-3 mt-4">{point.label}</h3>
            <p className="mt-4 text-mist">{point.note}</p>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <p className="mono shrink-0 text-mono-xs whitespace-nowrap text-slate tabular-nums">{`${String(active + 1).padStart(2, '0')} / ${String(points.length).padStart(2, '0')}`}</p>
            <div className="flex gap-2">
              <Button variant="line" size="sm" onClick={() => step(-1)} aria-label="Previous mark">
                PREV
              </Button>
              <Button variant="line" size="sm" onClick={() => step(1)} aria-label="Next mark">
                NEXT
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Figure>
  );
}
