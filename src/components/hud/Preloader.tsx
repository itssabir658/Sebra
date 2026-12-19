'use client';
import { useEffect, useRef, useState } from 'react';
import { gsap, EASE, DUR } from '@/lib/gsap';
import { sebraStore } from '@/store/sebra';
import { getLenis } from '@/lib/scroll';
import { boot } from '@/content/site';
import { REDUCED_MOTION_QUERY } from '@/hooks/useReducedMotion';

// Both are counted from the start of the navigation, not from when this script arrived:
// the overlay is in the server HTML, so it has been on screen since first paint.
const MIN_MS = 1200; // shortest the sequence is shown
const MAX_MS = 2200; // longest it may hold the page; the stage fades in whenever it is ready
const SESSION_KEY = 'sebra:booted';

/**
 * Boot sequence `SEBRA // 00—100%` (§2.3). Progress is real work only:
 * fonts (20%) + stage mount / shader pre-warm / first frame (80%, from the store).
 * The readout is written straight to the DOM from gsap.ticker.
 *
 * It plays once per tab. The inline script in <head> reads sessionStorage before first
 * paint and adds `.booted`, which keeps this overlay out of the way (globals.css); in
 * that case boot completes immediately and the page is usable at once. The same script
 * gives up on a slow connection (`.boot-failsafe`): the sequence never keeps a visitor
 * from a page that is already readable.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const stages = useRef<(HTMLLIElement | null)[]>([]);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const html = document.documentElement.classList;
    if (html.contains('booted') || html.contains('boot-failsafe')) {
      try {
        window.sessionStorage.setItem(SESSION_KEY, '1');
      } catch {}
      sebraStore.getState().setBootComplete();
      return;
    }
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
      try {
        window.sessionStorage.setItem(SESSION_KEY, '1');
      } catch {}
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
        // Solid while it covers the view, a sheet from the moment it moves (globals.css, §2.4).
        onStart: () => el.setAttribute('data-wiping', ''),
        onComplete: () => setGone(true),
      });
    };

    const tick = () => {
      if (finished) return;
      const s = sebraStore.getState();
      const elapsed = performance.now(); // ms since the navigation started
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
      className="pointer-events-auto fixed inset-0 z-20 flex-col items-center justify-center bg-sheet"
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
