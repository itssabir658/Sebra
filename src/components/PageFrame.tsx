'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { gsap, EASE, DUR } from '@/lib/gsap';
import { sebraStore, useSebra } from '@/store/sebra';
import { getLenis } from '@/lib/scroll';
import { REDUCED_MOTION_QUERY } from '@/hooks/useReducedMotion';

/**
 * The Lenis-scrolled DOM layer (§2.1). Owns the one DOM timeline for route
 * transitions: fade out (expo.out 0.6s) while the camera dives, fade back in once the
 * new route is mounted. Lenis is stopped for the duration (§3.1). While the full-screen
 * menu is open the page is inert, so focus and assistive technology stay in the menu,
 * and once the menu has covered the page it is not drawn at all (§2.4).
 */
export function PageFrame({ children }: { children: ReactNode }) {
  const main = useRef<HTMLElement>(null);
  const menuOpen = useSebra((s) => s.menuOpen);

  useEffect(() => {
    return sebraStore.subscribe(
      (s) => s.diving,
      (diving) => {
        const el = main.current;
        if (!el) return;
        gsap.killTweensOf(el);
        if (diving) {
          getLenis()?.stop();
          gsap.to(el, { opacity: 0, duration: 0.6, ease: EASE.expo });
        } else {
          getLenis()?.start();
          gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: EASE.expo, delay: 0.5 });
        }
      },
    );
  }, []);

  // The menu is a sheet (99.6%, §2.4), so a page of ink text behind it would show as a
  // ghost one level above black. The page is taken out of the picture once the menu's
  // wipe has covered it, and comes back the moment the menu starts to close. Opacity,
  // not visibility: a descendant can set itself visible again (the runway column does).
  useEffect(() => {
    const el = main.current;
    if (!el || !menuOpen) return;
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    const cover = gsap.delayedCall(reduced ? 0 : DUR.section, () => {
      if (!sebraStore.getState().diving) el.style.opacity = '0';
    });
    return () => {
      cover.kill();
      if (!sebraStore.getState().diving) el.style.opacity = '';
    };
  }, [menuOpen]);

  return (
    <main ref={main} id="main" tabIndex={-1} inert={menuOpen} className="relative z-[5] outline-none">
      {children}
    </main>
  );
}
