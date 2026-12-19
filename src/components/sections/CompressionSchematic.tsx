'use client';
import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { clamp, damp, lerp } from '@/lib/math';
import { home } from '@/content/home';

const { schematic } = home;
const pad3 = (n: number) => String(Math.round(n)).padStart(3, '0');

/**
 * Compression schematic (§4.2): Time / Capital / Manual Energy bars compress as the
 * figure scrolls through the viewport, or as the user drags across it. A visually hidden
 * range input is the same control for keyboards and assistive technology. All updates
 * are direct DOM writes from gsap.ticker; React renders this once.
 */
export function CompressionSchematic() {
  const section = useRef<HTMLElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const fills = useRef<(HTMLDivElement | null)[]>([]);
  const readouts = useRef<(HTMLSpanElement | null)[]>([]);
  const deltas = useRef<(HTMLSpanElement | null)[]>([]);
  const total = useRef<HTMLSpanElement>(null);
  const range = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const state = { target: 0, value: 0, dragging: false };

    const st = ScrollTrigger.create({
      trigger: section.current,
      start: 'top 85%',
      end: 'bottom 45%',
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

    // The range input reads as "input level": 100 is uncompressed, 0 fully compressed.
    const input = range.current!;
    const keyed = () => {
      state.target = clamp(1 - Number(input.value) / 100);
    };
    input.addEventListener('input', keyed);
    const net = (t: number) => schematic.bars.reduce((sum, bar) => sum + (100 - lerp(100, bar.compressed * 100, t)), 0) / schematic.bars.length;

    let last = -1;
    let level = -1;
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
      // Keep the range input in step with whatever moved the schematic (scroll, drag or keys).
      const next = Math.round((1 - state.target) * 100);
      if (next !== level) {
        level = next;
        input.value = String(next);
        input.setAttribute('aria-valuetext', `${next} of 100, ${schematic.netLabel.toLowerCase()} −${Math.round(net(state.target))}%`);
      }
    };
    gsap.ticker.add(tick);

    return () => {
      st.kill();
      gsap.ticker.remove(tick);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      input.removeEventListener('input', keyed);
    };
  }, []);

  return (
    <figure ref={section} data-schematic data-reveal="fade">
      <div
        ref={area}
        data-cursor="drag"
        className="pointer-events-auto relative touch-pan-y border border-hairline-strong bg-plate p-5 outline-offset-3 outline-signal select-none has-[:focus-visible]:outline md:p-8"
      >
        <input ref={range} type="range" min={0} max={100} step={5} defaultValue={100} aria-label={schematic.control} className="sr-only" />
        <div className="mono mb-6 flex justify-between gap-4 text-mono-xs text-slate">
          <span>{schematic.inputLabel}</span>
          <span>{schematic.hint}</span>
        </div>
        <ul className="space-y-6">
          {schematic.bars.map((bar, i) => (
            <li key={bar.id} className="grid grid-cols-[minmax(0,7.5rem)_1fr_auto] items-center gap-4 max-md:grid-cols-[1fr_auto]">
              <span className="mono text-mono-xs text-mist max-md:col-span-2">{bar.label}</span>
              <div className="relative h-3 border border-hairline-strong">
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
            {schematic.netLabel}{' '}
            <span ref={total} className="text-ink" data-schematic-total>
              −000%
            </span>
          </span>
        </div>
      </div>
      <figcaption className="mono mt-4 text-mono-xs text-slate">{schematic.caption}</figcaption>
    </figure>
  );
}
