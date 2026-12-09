'use client';
import { useEffect, useRef } from 'react';
import { gsap, EASE, DUR } from '@/lib/gsap';
import { sebraStore } from '@/store/sebra';
import { pad4 } from '@/lib/math';
import { SebraWordmark } from '@/components/ui/SebraWordmark';
import { MonoLabel } from '@/components/ui/MonoLabel';
import { EnterSystems } from '@/components/sections/EnterSystems';
import { threshold } from '@/content/threshold';
import { REDUCED_MOTION_QUERY } from '@/hooks/useReducedMotion';

const HIDDEN_CLIP = 'inset(0% 100% 0% 0%)';
const SHOWN_CLIP = 'inset(0% 0% 0% 0%)';

/**
 * Threshold hero (§4.2): masked wordmark reveal at boot completion, headline, and a
 * mono telemetry line written from gsap.ticker (no React re-renders).
 */
export function ThresholdHero() {
  const mark = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const telemetry = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    const reveal = () => {
      if (!mark.current || !copy.current) return;
      if (reduced) {
        gsap.set(mark.current, { clipPath: SHOWN_CLIP });
        gsap.set(copy.current, { opacity: 1, y: 0 });
        return;
      }
      gsap.to(mark.current, { clipPath: SHOWN_CLIP, duration: DUR.camera, ease: EASE.expo });
      gsap.to(copy.current, { opacity: 1, y: 0, duration: DUR.section, ease: EASE.out, delay: 0.25 });
    };
    const unsub = sebraStore.subscribe(
      (s) => s.bootComplete,
      (done) => done && reveal(),
      { fireImmediately: true },
    );

    // Live telemetry: session clock, scroll depth in "mm", frame rate.
    const t0 = performance.now();
    let fps = 60;
    let last = '';
    const tick = (_t: number, dt: number) => {
      if (dt > 0) fps += (1000 / dt - fps) * 0.05;
      const s = sebraStore.getState();
      const secs = (performance.now() - t0) / 1000;
      const mm = Math.floor(s.scrollProgress * 6000);
      const text = `T+ ${String(Math.floor(secs / 60)).padStart(2, '0')}:${(secs % 60).toFixed(1).padStart(4, '0')} · DEPTH ${pad4(mm)} MM · ${Math.round(Math.min(fps, 240))} FPS`;
      if (text !== last && telemetry.current) {
        telemetry.current.textContent = text;
        last = text;
      }
    };
    gsap.ticker.add(tick);
    return () => {
      unsub();
      gsap.ticker.remove(tick);
    };
  }, []);

  return (
    <section className="flex min-h-svh flex-col justify-end px-5 pb-[14vh] md:px-8">
      <div className="max-w-[60vw] max-md:max-w-none">
        <MonoLabel className="mb-8 block">{threshold.kicker}</MonoLabel>
        <div ref={mark} data-wordmark className="mb-10 text-ink" style={{ clipPath: HIDDEN_CLIP }}>
          <SebraWordmark className="h-auto w-[min(46vw,560px)] max-md:w-[78vw]" />
        </div>
        <div ref={copy} style={{ opacity: 0, transform: 'translateY(24px)' }}>
          <h1 className="display max-w-[14ch] text-h2 font-medium text-ink">{threshold.headline}</h1>
          <p className="mt-6 max-w-[44ch] text-lead text-slate">{threshold.sub}</p>
          <p ref={telemetry} aria-hidden className="mono mt-8 text-mono-xs text-slate">
            T+ 00:00.0 · DEPTH 0000 MM · 60 FPS
          </p>
          <div className="mt-10">
            <EnterSystems />
          </div>
        </div>
      </div>
    </section>
  );
}
