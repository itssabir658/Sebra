'use client';
import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Releases `[data-reveal]` elements (globals.css) as they enter the viewport. One
 * observer per page, scoped to this page's own root: with Cache Components a hidden
 * route stays in the DOM, so nothing here queries the document.
 */
export function RevealScope({ children, className = '' }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const targets = el.querySelectorAll<HTMLElement>('[data-reveal]:not([data-shown])');
    if (!('IntersectionObserver' in window)) {
      targets.forEach((t) => t.setAttribute('data-shown', ''));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute('data-shown', '');
          io.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.01 },
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  );
}
