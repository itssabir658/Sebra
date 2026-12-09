import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { writeScroll } from '@/store/sebra';

/**
 * The single Lenis instance (§3.1), driven by gsap.ticker and bridged to ScrollTrigger.
 * Lenis is the only producer of the transient scroll fields in the store.
 */
let lenis: Lenis | null = null;
let tickerFn: ((time: number) => void) | null = null;

export function initScroll(): Lenis {
  if (lenis) return lenis;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  lenis = new Lenis({ lerp: reduced ? 1 : 0.1, smoothWheel: !reduced, autoRaf: false });

  lenis.on('scroll', (l: Lenis) => {
    writeScroll(l.progress || 0, l.velocity || 0);
    ScrollTrigger.update();
  });

  tickerFn = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(tickerFn);
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export function destroyScroll() {
  if (tickerFn) gsap.ticker.remove(tickerFn);
  lenis?.destroy();
  lenis = null;
  tickerFn = null;
}

export function getLenis() {
  return lenis;
}

/** Jump to top without animation (route changes). */
export function resetScroll() {
  lenis?.scrollTo(0, { immediate: true, force: true });
  writeScroll(0, 0);
}
