'use client';
import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { clamp, damp, lerp } from '@/lib/math';
import { MonoLabel } from '@/components/ui/MonoLabel';
import { threshold } from '@/content/threshold';

const { schematic } = threshold;
const pad3 = (n: number) => String(Math.round(n)).padStart(3, '0');

/**
 * Compression schematic (§4.2): Time / Capital / Manual Energy bars compress as the
 * section scrolls through, or as the user drags across it. All updates are direct DOM
 * writes from gsap.ticker; React renders this once.
 */
export function CompressionSchematic() {
  const section = useRef<HTMLElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const fills = useRef<(HTMLDivElement | null)[]>([]);
  const readouts = useRef<(HTMLSpanElement | null)[]>([]);
  const deltas = useRef<(HTMLSpanElement | null)[]>([]);
  const total = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const state = { target: 0, value: 0, dragging: false };

    const st = ScrollTrigger.create({
      trigger: section.current,
      start: 'top 70%',
      end: 'bottom 60%',
      onUpdate: (self) => {
        if (!state.dragging) state.target = self.progress;
      },
    });

    const el = area.current!;
    const fromPointer = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      state.target = clamp(1 - (e.clientX - r.left) / r.width);
    };
    const down = (e: PointerEvent) => {
      state.dragging = true;
      el.setPointerCapture(e.pointerId);
      fromPointer(e);
    };
    const move = (e: PointerEvent) => state.dragging && fromPointer(e);
    const up = () => {
      state.dragging = false;
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);

    let last = -1;
    const tick = (_t: number, dtMs: number) => {
      state.value = damp(state.value, state.target, 8, Math.min(dtMs / 1000, 0.05));
      if (Math.abs(state.value - last) < 0.0005) return;
      last = state.value;
      let sum = 0;
      schematic.bars.forEach((bar, i) => {
        const pct = lerp(100, bar.compressed * 100, state.value);
        sum += 100 - pct;
        const f = fills.current[i];
        if (f) f.style.transform = `scaleX(${pct / 100})`;
        const r = readouts.current[i];
        if (r) r.textContent = pad3(pct);
        const d = deltas.current[i];
        if (d) d.textContent = `−${pad3(100 - pct)}%`;
      });
      if (total.current) total.current.textContent = `−${pad3(sum / schematic.bars.length)}%`;
    };
    gsap.ticker.add(tick);

    return () => {
      st.kill();
      gsap.ticker.remove(tick);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
    };
  }, []);

  return (
    <section ref={section} data-schematic className="flex min-h-[120vh] flex-col justify-center px-5 md:px-8">
      <div className="max-w-[60vw] max-md:max-w-none">
        <MonoLabel className="mb-6 block">{schematic.kicker}</MonoLabel>
        <h2 className="display max-w-[18ch] text-h3 font-medium text-ink">{schematic.title}</h2>
        <p className="mt-4 max-w-[44ch] text-slate">{schematic.lead}</p>

        <div
          ref={area}
          data-cursor="drag"
          className="pointer-events-auto mt-14 touch-pan-y select-none border border-hairline bg-carbon p-5 md:p-8"
        >
          <div className="mono mb-6 flex justify-between text-mono-xs text-slate">
            <span>INPUT INDEX</span>
            <span>{schematic.hint}</span>
          </div>
          <ul className="space-y-6">
            {schematic.bars.map((bar, i) => (
              <li key={bar.id} className="grid grid-cols-[minmax(0,7.5rem)_1fr_auto] items-center gap-4 max-md:grid-cols-[1fr_auto]">
                <span className="mono text-mono-xs text-slate max-md:col-span-2">{bar.label}</span>
                <div className="relative h-3 border border-hairline">
                  <div
                    ref={(el) => {
                      fills.current[i] = el;
                    }}
                    className="absolute inset-y-0 left-0 w-full origin-left border-r border-ink bg-hairline-strong"
                  />
                </div>
                <span className="mono w-28 text-right text-mono-xs text-ink tabular-nums">
                  <span
                    ref={(el) => {
                      readouts.current[i] = el;
                    }}
                  >
                    100
                  </span>
                  <span
                    className="ml-3 text-slate"
                    ref={(el) => {
                      deltas.current[i] = el;
                    }}
                  >
                    −000%
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mono mt-4 grid grid-cols-[minmax(0,7.5rem)_1fr_auto] gap-4 text-mono-xs text-slate max-md:grid-cols-[1fr_auto]">
            <span className="max-md:hidden" />
            <span className="flex justify-between">
              {schematic.scale.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </span>
            <span className="w-28 text-right">
              NET <span ref={total} className="text-ink" data-schematic-total>−000%</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
