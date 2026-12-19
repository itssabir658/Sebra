'use client';
import { useEffect, useRef, useState } from 'react';
import { Figure } from '@/components/ui/Figure';
import { Pip } from '@/components/ui/HairlineButton';

interface Lane {
  id: string;
  name: string;
  note?: string;
}

interface Node {
  id: string;
  lane: string;
  label: string;
  does: string;
  without: string;
}

interface Props {
  lanes: readonly Lane[];
  nodes: readonly Node[];
  links: readonly (readonly [string, string])[];
  caption: string;
  doesLabel: string;
  withoutLabel: string;
}

/**
 * Column of each component on the five-column drawing (frames of 53rem and wider). Chosen so that the
 * links that cross lanes run straight down wherever they can.
 */
const COLUMN: Record<string, number> = {
  interface: 1, gateway: 2, orchestrator: 3, agents: 4, models: 5,
  knowledge: 1, retrieval: 2, memory: 3,
  records: 3, tools: 4, approval: 5,
  guardrails: 1, evals: 3, observability: 5,
};

interface Wire {
  key: string;
  from: string;
  to: string;
  d: string;
  head: string;
}

const ARROW = 4;

/** Orthogonal connector between two component boxes, with an arrowhead at the target. */
function route(a: DOMRect, b: DOMRect, o: DOMRect): { d: string; head: string } {
  const sameRow = Math.abs(a.top - b.top) < a.height / 2;
  if (sameRow) {
    const y = a.top + a.height / 2 - o.top;
    const ltr = b.left > a.left;
    const x1 = (ltr ? a.right : a.left) - o.left;
    const x2 = (ltr ? b.left : b.right) - o.left;
    const s = ltr ? -1 : 1;
    return { d: `M${x1} ${y}H${x2}`, head: `${x2},${y} ${x2 + s * ARROW},${y - ARROW} ${x2 + s * ARROW},${y + ARROW}` };
  }
  const x1 = a.left + a.width / 2 - o.left;
  const y1 = a.bottom - o.top;
  const x2 = b.left + b.width / 2 - o.left;
  const y2 = b.top - o.top;
  // Turn just above the target so parallel runs through the lane above stay apart.
  const mid = y2 - 14;
  const d = Math.abs(x1 - x2) < 1 ? `M${x1} ${y1}V${y2}` : `M${x1} ${y1}V${mid}H${x2}V${y2}`;
  return { d, head: `${x2},${y2} ${x2 - ARROW},${y2 - ARROW} ${x2 + ARROW},${y2 - ARROW}` };
}

/**
 * Fig. "reference architecture": the components of an agentic system in four lanes.
 * Selecting a component lights the links it takes part in and explains what it does
 * and what fails without it. In a frame too narrow for five labelled columns the lanes
 * become grouped lists and the wires are dropped: the grouping carries the structure.
 */
export function ArchitectureFigure({ lanes, nodes, links, caption, doesLabel, withoutLabel }: Props) {
  const [active, setActive] = useState('orchestrator');
  const [wires, setWires] = useState<Wire[]>([]);
  const board = useRef<HTMLDivElement>(null);
  const boxes = useRef(new Map<string, HTMLButtonElement>());

  useEffect(() => {
    const el = board.current;
    if (!el) return;
    const measure = () => {
      const o = el.getBoundingClientRect();
      // Wires are only drawn on the five-column drawing (lane label + five columns).
      const lane = el.querySelector('[data-lane]');
      const drawing = lane ? getComputedStyle(lane).gridTemplateColumns.split(' ').length >= 6 : false;
      if (!drawing || o.width === 0) {
        setWires([]);
        return;
      }
      const next: Wire[] = [];
      for (const [from, to] of links) {
        const a = boxes.current.get(from)?.getBoundingClientRect();
        const b = boxes.current.get(to)?.getBoundingClientRect();
        if (a && b) next.push({ key: `${from}>${to}`, from, to, ...route(a, b, o) });
      }
      setWires(next);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    void document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [links]);

  const node = nodes.find((n) => n.id === active) ?? nodes[0];
  const lane = lanes.find((l) => l.id === node.lane);
  const linked = new Set<string>();
  for (const [from, to] of links) {
    if (from === active) linked.add(to);
    if (to === active) linked.add(from);
  }

  return (
    <Figure caption={caption}>
      <div ref={board} className="relative p-5 @2xl:p-8 @[60rem]:p-10">
        <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible" fill="none">
          {wires.map((w) => {
            const on = w.from === active || w.to === active;
            return (
              <g key={w.key} className={`transition-colors duration-[450ms] ${on ? 'text-ink' : 'text-hairline-bright'}`}>
                <path d={w.d} stroke="currentColor" strokeWidth="1" />
                <polygon points={w.head} fill="currentColor" />
              </g>
            );
          })}
        </svg>

        <div className="relative space-y-7 @[53rem]:space-y-10">
          {lanes.map((l) => {
            const control = l.id === 'control';
            return (
              <div key={l.id} role="group" aria-label={l.name} className={control ? 'border-t border-dashed border-hairline-bright pt-6 @[53rem]:pt-8' : ''}>
                <div data-lane className="grid grid-cols-2 gap-2 @lg:grid-cols-3 @2xl:grid-cols-4 @[53rem]:grid-cols-[5.5rem_repeat(5,minmax(0,1fr))] @[53rem]:gap-x-3">
                  <p className="mono col-span-full text-mono-xs text-slate @[53rem]:col-span-1 @[53rem]:self-center">
                    {l.name}
                    {l.note ? <span className="mt-1 block text-slate normal-case @[53rem]:hidden">{l.note}</span> : null}
                  </p>
                  {nodes
                    .filter((n) => n.lane === l.id)
                    .map((n) => {
                      const on = n.id === active;
                      const near = linked.has(n.id);
                      return (
                        <button
                          key={n.id}
                          ref={(el) => {
                            if (el) boxes.current.set(n.id, el);
                            else boxes.current.delete(n.id);
                          }}
                          type="button"
                          aria-pressed={on}
                          data-magnetic
                          onClick={() => setActive(n.id)}
                          style={{ ['--col' as string]: COLUMN[n.id] + 1 }}
                          className={`mono pointer-events-auto flex min-h-12 items-center gap-2 border bg-sheet px-3 py-2 text-left text-mono-xs transition-colors duration-[180ms] @[53rem]:col-start-[var(--col)] @[53rem]:min-h-14 @[53rem]:px-2.5 ${
                            on ? 'border-ink text-ink' : near ? 'border-hairline-bright text-ink' : 'border-hairline-strong text-mist hover:border-hairline-bright hover:text-ink'
                          }`}
                        >
                          <Pip active={on} />
                          <span>{n.label}</span>
                        </button>
                      );
                    })}
                </div>
                {l.note ? <p className="mono mt-3 hidden text-mono-xs text-slate @[53rem]:block @[53rem]:pl-[calc(5.5rem+0.75rem)]">{l.note}</p> : null}
              </div>
            );
          })}
        </div>
      </div>

      <div aria-live="polite" className="grid gap-x-10 gap-y-6 border-t border-hairline-strong p-5 @xl:grid-cols-2 @2xl:p-8 @[53rem]:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_minmax(0,6fr)] @[60rem]:px-10">
        <div className="@xl:col-span-2 @[53rem]:col-span-1">
          <p className="mono text-mono-xs text-slate">{lane?.name}</p>
          <h3 className="heading-3 mt-3">{node.label}</h3>
        </div>
        <div>
          <p className="mono mb-3 text-mono-xs text-slate">{doesLabel}</p>
          <p>{node.does}</p>
        </div>
        <div>
          <p className="mono mb-3 text-mono-xs text-slate">{withoutLabel}</p>
          <p className="text-mist">{node.without}</p>
        </div>
      </div>
    </Figure>
  );
}
