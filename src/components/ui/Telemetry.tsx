'use client';
import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { sebraStore } from '@/store/sebra';
import { pad4 } from '@/lib/math';

/**
 * Live telemetry line (§4.2): session clock, scroll depth in "mm" and frame rate.
 * Written straight to the DOM from gsap.ticker; React renders it once.
 */
export function Telemetry({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let fps = 60;
    let last = '';
    const tick = (_t: number, dt: number) => {
      if (dt > 0) fps += (1000 / dt - fps) * 0.05;
      const secs = performance.now() / 1000;
      const mm = Math.floor(sebraStore.getState().scrollProgress * 6000);
      const text = `T+ ${String(Math.floor(secs / 60)).padStart(2, '0')}:${(secs % 60).toFixed(1).padStart(4, '0')} · DEPTH ${pad4(mm)} MM · ${Math.round(Math.min(fps, 240))} FPS`;
      if (text !== last && ref.current) {
        ref.current.textContent = text;
        last = text;
      }
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  return (
    <span ref={ref} aria-hidden data-telemetry className={`mono text-mono-xs text-slate tabular-nums ${className}`}>
      T+ 00:00.0 · DEPTH 0000 MM · 60 FPS
    </span>
  );
}
