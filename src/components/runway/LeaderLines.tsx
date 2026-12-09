'use client';
import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { sebraStore } from '@/store/sebra';

const MAX = 8;

/**
 * Leader lines (§4.3): curved hairlines from the active rail item to its pillar opener
 * and visible cards, recomputed every frame from getBoundingClientRect on gsap.ticker.
 * Drawn in a fixed SVG above the runway; opacity follows the tilt.
 */
export function LeaderLines({ active }: { active: boolean }) {
  const svg = useRef<SVGSVGElement>(null);
  const paths = useRef<(SVGPathElement | null)[]>([]);

  useEffect(() => {
    if (!active) return;
    const pool = paths.current;
    const vw = () => window.innerWidth;
    const vh = () => window.innerHeight;
    const tick = () => {
      const s = sebraStore.getState();
      const el = svg.current;
      if (!el) return;
      el.style.opacity = String(s.runway.t * (s.focusedCardId ? 0 : 1));
      const id = s.activePillar;
      const rail = id ? document.querySelector<HTMLElement>(`[data-rail-item="${id}"]`) : null;
      let n = 0;
      if (rail && rail.offsetParent) {
        const r = rail.getBoundingClientRect();
        const x0 = r.right + 10;
        const y0 = r.top + r.height / 2;
        const targets: Element[] = [];
        const title = document.querySelector(`[data-opener-title="${id}"]`);
        if (title) targets.push(title);
        document.querySelectorAll(`[data-pillar-card="${id}"]`).forEach((c) => targets.push(c));
        for (const t of targets) {
          if (n >= MAX) break;
          const b = t.getBoundingClientRect();
          if (b.bottom < 0 || b.top > vh() || b.right < 0 || b.left > vw()) continue;
          const x1 = b.left - 6;
          const y1 = b.top + Math.min(b.height / 2, 24);
          const dx = Math.max(40, (x1 - x0) * 0.5);
          paths.current[n]?.setAttribute('d', `M${x0} ${y0} C${x0 + dx} ${y0} ${x1 - dx} ${y1} ${x1} ${y1}`);
          n++;
        }
      }
      for (let i = n; i < MAX; i++) paths.current[i]?.setAttribute('d', '');
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      pool.forEach((p) => p?.setAttribute('d', ''));
    };
  }, [active]);

  return (
    <svg
      ref={svg}
      aria-hidden
      data-leader-lines
      className="pointer-events-none fixed inset-0 z-[6] h-full w-full"
      style={{ opacity: 0 }}
    >
      {Array.from({ length: MAX }, (_, i) => (
        <path
          key={i}
          ref={(p) => {
            paths.current[i] = p;
          }}
          fill="none"
          stroke="var(--color-hairline-strong)"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}
