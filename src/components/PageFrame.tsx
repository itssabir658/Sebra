'use client';
import { useEffect, useRef, type ReactNode } from 'react';
import { gsap, EASE } from '@/lib/gsap';
import { sebraStore } from '@/store/sebra';
import { getLenis } from '@/lib/scroll';

/**
 * The Lenis-scrolled DOM layer (§2.1). Owns the one DOM timeline for route
 * transitions: fade out (expo.out 0.6s) while the camera dives, fade back in once the
 * new route is mounted. Lenis is stopped for the duration (§3.1).
 */
export function PageFrame({ children }: { children: ReactNode }) {
  const main = useRef<HTMLElement>(null);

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

  return (
    <main ref={main} className="relative z-[5]">
      {children}
    </main>
  );
}
