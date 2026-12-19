'use client';
import { useEffect, useRef } from 'react';
import { gsap, EASE, DUR } from '@/lib/gsap';
import { sebraStore, useSebra } from '@/store/sebra';
import { getLenis } from '@/lib/scroll';
import { DEPTH_STEP, PERSPECTIVE, RUNWAY_GUTTER, runwayCss, runwayPose } from '@/lib/runway';
import { constellationFrame } from '@/lib/constellation';
import { pillars, systemsCopy } from '@/content/pillars';
import { PillarSection } from '@/components/runway/PillarSection';
import { RunwayEnd } from '@/components/runway/RunwayEnd';
import { LeaderLines } from '@/components/runway/LeaderLines';
import { CardInspector } from '@/components/runway/CardInspector';
import { REDUCED_MOTION_QUERY } from '@/hooks/useReducedMotion';
import { TOUCH_QUERY } from '@/hooks/useIsTouch';
import type { PillarId } from '@/types/sebra';

/** Pixel offset of an element from the column top (layout space, ignores transforms). */
function offsetWithin(el: HTMLElement, root: HTMLElement) {
  let v = 0;
  let n: HTMLElement | null = el;
  while (n && n !== root) {
    v += n.offsetTop;
    n = n.offsetParent as HTMLElement | null;
  }
  return v;
}

/** Jump the runway so a pillar opener sits at the reading position. */
export function scrollToPillar(id: PillarId, immediate = false) {
  const s = sebraStore.getState();
  const o = s.runway.openers.find((x) => x.id === id);
  if (!o) return;
  const target = Math.max(0, o.v - (s.viewMode === 'blueprint' ? 0 : 96));
  getLenis()?.resize(); // the spacer may have just grown
  getLenis()?.scrollTo(target, immediate ? { immediate: true, force: true } : { duration: 1.2, easing: (t: number) => 1 - Math.pow(2, -10 * t), force: true });
}

/**
 * The runway (§4.3): one continuous DOM column inside a fixed perspective stage.
 * Editorial = flat (t=0); blueprint = tilted (t=1). The column is moved by
 * translateY(-scrollY) in both states, so Lenis keeps driving a normal document scroll
 * (via the spacer) and the WebGL floor can reproduce the exact same transform.
 *
 * This component owns the DOM timelines for viewMode (§2.2): column visibility, the
 * tilt tween of `runway.t`, and Lenis stop/start around inspection.
 */
export function Runway() {
  const mode = useSebra((s) => s.viewMode);
  const column = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const spacer = useRef<HTMLDivElement>(null);
  const intro = useRef<HTMLDivElement>(null);

  // Measure layout → store (single producer), keep the spacer in sync.
  useEffect(() => {
    const col = column.current!;
    const measure = () => {
      const rw = sebraStore.getState().runway;
      rw.height = col.offsetHeight;
      rw.colWidth = content.current?.offsetWidth ?? 720;
      rw.openers = pillars.map((p) => {
        const el = col.querySelector<HTMLElement>(`[data-opener="${p.id}"]`);
        return { id: p.id, v: el ? offsetWithin(el, col) : 0 };
      });
      rw.version++;
      const showing = sebraStore.getState().viewMode !== 'constellation';
      if (spacer.current) spacer.current.style.height = showing ? `${rw.height}px` : '100svh';
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(col);
    window.addEventListener('resize', measure);
    void document.fonts?.ready.then(measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  // Keyboard focus inside the column. The column is fixed, so the browser cannot bring
  // a focused card or link into view by itself: scroll the page, which is what moves
  // the runway. (The stage clips without being a scroll container, so focus cannot
  // scroll it out of register with the WebGL floor either.)
  useEffect(() => {
    const col = column.current!;
    const onFocus = (e: FocusEvent) => {
      const el = e.target as HTMLElement;
      if (!el.matches(':focus-visible')) return; // a click leaves the page where it is
      const s = sebraStore.getState();
      if (s.viewMode === 'constellation' || s.focusedCardId) return;
      // Blueprint: just past the pivot, where the plane is nearest. Editorial: a third of the way down.
      const lead = s.viewMode === 'blueprint' ? 220 : window.innerHeight * 0.35;
      const target = Math.max(0, offsetWithin(el, col) - lead);
      const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
      getLenis()?.scrollTo(target, reduced ? { immediate: true, force: true } : { duration: DUR.ui, easing: (t: number) => 1 - Math.pow(2, -10 * t), force: true });
    };
    col.addEventListener('focusin', onFocus);
    return () => col.removeEventListener('focusin', onFocus);
  }, []);

  // The line under the constellation is centred on it, wherever the frame puts it.
  useEffect(() => {
    const place = () => {
      const frame = constellationFrame(document.documentElement.clientWidth, window.innerHeight);
      if (intro.current) intro.current.style.left = `${frame.centerPx}px`;
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, []);

  // Per-frame: column transform from (scrollY, t) and active pillar tracking.
  useEffect(() => {
    const col = column.current!;
    let last = '';
    const tick = () => {
      const s = sebraStore.getState();
      const rw = s.runway;
      const vh = window.innerHeight;
      const scroll = window.scrollY;
      const css = runwayCss(runwayPose(rw.t, vh), scroll);
      if (css !== last) {
        col.style.transform = css;
        last = css;
      }
      if (s.viewMode !== 'constellation' && !s.focusedCardId) {
        const head = scroll + (rw.t > 0.5 ? 40 : vh * 0.35);
        let active: PillarId | null = rw.openers[0]?.id ?? null;
        for (const o of rw.openers) if (o.v <= head) active = o.id;
        if (active !== s.activePillar) s.setActivePillar(active);
      }
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  // viewMode transitions (DOM side).
  useEffect(() => {
    const rw = sebraStore.getState().runway;
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    const apply = (m: typeof mode, prev?: typeof mode) => {
      const col = column.current!;
      const sp = spacer.current!;
      const showing = m !== 'constellation';
      gsap.killTweensOf(rw);
      const touch = window.matchMedia(TOUCH_QUERY).matches;
      const tTarget = m === 'blueprint' && !touch ? 1 : 0;
      if (reduced || prev === undefined) rw.t = tTarget;
      else gsap.to(rw, { t: tTarget, duration: DUR.camera, ease: EASE.camera });

      sp.style.height = showing ? `${rw.height}px` : '100svh';
      col.style.visibility = showing ? 'visible' : 'hidden';
      gsap.to(col, { opacity: showing ? 1 : 0, duration: reduced ? 0 : DUR.ui, ease: EASE.expo });
      if (intro.current) gsap.to(intro.current, { opacity: showing ? 0 : 1, duration: reduced ? 0 : DUR.ui, ease: EASE.expo });

      if (m === 'constellation') {
        getLenis()?.scrollTo(0, { immediate: true, force: true });
      } else if (prev === 'constellation') {
        const id = sebraStore.getState().activePillar;
        requestAnimationFrame(() => (id ? scrollToPillar(id, true) : undefined));
      }
    };
    apply(sebraStore.getState().viewMode);
    const unsub = sebraStore.subscribe((s) => s.viewMode, (m, prev) => apply(m, prev));
    return () => {
      unsub();
      gsap.killTweensOf(rw);
      rw.t = 0;
    };
  }, []);

  return (
    <>
      <div ref={spacer} aria-hidden style={{ height: '100svh' }} />
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden supports-[overflow:clip]:overflow-clip"
        style={{ perspective: `${PERSPECTIVE}px`, perspectiveOrigin: '50% 50%' }}
      >
        <div
          ref={column}
          data-runway-column
          className="absolute top-0 left-0 w-full"
          style={{ transformOrigin: '50% 0', visibility: 'hidden', opacity: 0, willChange: 'transform' }}
        >
          <div ref={content} className="relative mx-auto w-[min(760px,100vw)] pt-[22vh] lg:w-[min(760px,calc(100vw-560px))]">
            <DepthMarkers />
            {pillars.map((p, i) => (
              <PillarSection key={p.id} pillar={p} index={i} />
            ))}
            <RunwayEnd />
          </div>
        </div>
      </div>
      <div
        ref={intro}
        className="pointer-events-none fixed bottom-[14vh] left-1/2 w-full max-w-[640px] -translate-x-1/2 px-5 text-center"
      >
        {/* The sheet's one <h1> (§4.1). The pillar titles on the runway are its <h2>s. */}
        <h1 className="mono text-mono-xs text-slate">{systemsCopy.kicker}</h1>
        <p className="mono mt-3 text-mono-xs text-ink">{systemsCopy.intro}</p>
      </div>
      <LeaderLines active={mode === 'blueprint'} />
      <CardInspector />
    </>
  );
}

/**
 * Depth markers every 1500 "mm" on both runway edges, plus zero-size registration
 * anchors (`data-reg`) used by the checkpoint to verify DOM ⇄ WebGL alignment.
 */
function DepthMarkers() {
  const marks = Array.from({ length: 8 }, (_, i) => i * DEPTH_STEP);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-y-0 -left-[64px] -right-[64px]">
      {marks.map((v) =>
        (['l', 'r'] as const).map((side) => (
          <div
            key={`${side}${v}`}
            className="absolute"
            style={{ top: v, [side === 'l' ? 'left' : 'right']: 0 }}
          >
            <i data-reg={`${side}:${v}`} data-reg-side={side} data-reg-v={v} className="absolute top-0 left-0 block size-0" />
            <span
              className={`mono absolute -top-[7px] text-mono-xs text-slate ${side === 'l' ? 'right-3' : 'left-3'}`}
            >
              {String(v).padStart(4, '0')}
            </span>
          </div>
        )),
      )}
    </div>
  );
}

export const REG_GUTTER = RUNWAY_GUTTER;
