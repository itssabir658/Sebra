'use client';
import { useEffect, useRef, useState } from 'react';
import { gsap, EASE, DUR } from '@/lib/gsap';
import { sebraStore } from '@/store/sebra';
import { getLenis } from '@/lib/scroll';
import { boot } from '@/content/threshold';
import { REDUCED_MOTION_QUERY } from '@/hooks/useReducedMotion';

const MIN_MS = 1200;
const MAX_MS = 3200; // failsafe if WebGL never reports ready (e.g. no GPU)

/**
 * Boot sequence `SEBRA // 00—100%` (§2.3). Progress is real work only:
 * fonts (20%) + stage mount / shader pre-warm / first frame (80%, from the store).
 * The readout is written straight to the DOM from gsap.ticker.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const stages = useRef<(HTMLLIElement | null)[]>([]);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    let fonts = false;
    let finished = false;
    let shown = 0;
    void (document.fonts?.ready ?? Promise.resolve()).then(() => {
      fonts = true;
    });
    getLenis()?.stop();

    const finish = () => {
      finished = true;
      gsap.ticker.remove(tick);
      sebraStore.getState().setBootComplete();
      getLenis()?.start();
      const el = root.current;
      if (!el || reduced) {
        setGone(true);
        return;
      }
      gsap.to(el, {
        clipPath: 'inset(0% 0% 100% 0%)',
        duration: DUR.section,
        ease: EASE.expo,
        delay: 0.15,
        onComplete: () => setGone(true),
      });
    };

    const tick = () => {
      if (finished) return;
      const s = sebraStore.getState();
      const elapsed = performance.now() - start;
      const real = (fonts ? 20 : 0) + s.bootProgress * 0.8;
      const cap = (elapsed / MIN_MS) * 100;
      shown = Math.min(cap, shown + (real - shown) * 0.12, real);
      if (real >= 100 && cap >= 100) shown = 100;
      const n = Math.floor(shown);
      if (count.current) count.current.textContent = String(n).padStart(3, '0');
      if (bar.current) bar.current.style.transform = `scaleX(${shown / 100})`;
      const done = [fonts, s.bootProgress >= 30, s.bootProgress >= 90, s.bootProgress >= 100];
      done.forEach((d, i) => stages.current[i]?.classList.toggle('text-ink', d));
      if ((n >= 100 && s.sceneReady && fonts) || elapsed > MAX_MS) {
        if (count.current) count.current.textContent = '100';
        if (bar.current) bar.current.style.transform = 'scaleX(1)';
        finish();
      }
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
    };
  }, []);

  if (gone) return null;
  return (
    <div
      ref={root}
      data-sebra-preloader
      role="progressbar"
      aria-label="Loading SEBRA"
      className="pointer-events-auto fixed inset-0 z-20 flex flex-col items-center justify-center bg-obsidian"
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
    >
      <p className="mono text-mono-sm text-ink">
        {boot.label} <span ref={count}>000</span>%
      </p>
      <div className="mt-4 h-px w-48 bg-hairline">
        <div ref={bar} className="h-px w-full origin-left bg-ink" style={{ transform: 'scaleX(0)' }} />
      </div>
      <ul className="mono mt-4 flex gap-4 text-mono-xs text-slate">
        {boot.stages.map((st, i) => (
          <li
            key={st}
            ref={(el) => {
              stages.current[i] = el;
            }}
          >
            {st}
          </li>
        ))}
      </ul>
    </div>
  );
}
