'use client';
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { gsap, EASE, DUR } from '@/lib/gsap';
import { sebraStore } from '@/store/sebra';
import { REDUCED_MOTION_QUERY } from '@/hooks/useReducedMotion';

/**
 * The page-entry moment: headline lines rise from their masks and the supporting copy
 * fades in behind them.
 *
 * - First load in a tab: waits under the preloader and plays as it wipes away.
 * - Client navigation (or a route shown again): plays immediately, before paint.
 * - Hard load in a tab that has already booted: does nothing, so server-rendered
 *   content is never hidden and re-shown.
 *
 * The hidden state is only ever set from JS, so a page without JS shows everything.
 */
export function HeroReveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
    const lines = Array.from(el.querySelectorAll<HTMLElement>('.line > span'));
    const fades = Array.from(el.querySelectorAll<HTMLElement>('[data-hero-fade]'));
    const all = [...lines, ...fades];

    const play = () => {
      gsap.fromTo(lines, { yPercent: 108 }, { yPercent: 0, duration: DUR.camera, ease: EASE.expo, stagger: 0.09, clearProps: 'transform' });
      gsap.fromTo(fades, { opacity: 0 }, { opacity: 1, duration: DUR.section, ease: EASE.out, delay: 0.3, stagger: 0.06, clearProps: 'opacity' });
    };

    let unsub = () => {};
    if (sebraStore.getState().bootComplete) {
      play();
    } else if (!document.documentElement.classList.contains('booted')) {
      gsap.set(lines, { yPercent: 108 });
      gsap.set(fades, { opacity: 0 });
      unsub = sebraStore.subscribe(
        (s) => s.bootComplete,
        (done) => done && play(),
      );
    }
    return () => {
      unsub();
      gsap.killTweensOf(all);
      gsap.set(all, { clearProps: 'transform,opacity' });
    };
  }, []);

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
