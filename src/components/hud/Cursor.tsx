'use client';
import { useEffect, useRef } from 'react';
import { gsap, EASE } from '@/lib/gsap';
import { sebraStore } from '@/store/sebra';
import { audio } from '@/lib/audio';
import { lerp, pad4 } from '@/lib/math';
import { useIsTouch } from '@/hooks/useIsTouch';
import { bump } from '@/lib/debug';

const LABELS: Record<string, string> = { text: '[ READ ]', drag: '[ DRAG ]', inspect: '[ INSPECT ]', open: '[ OPEN ]', select: '[ SELECT ]' };
const ARM = 8; // bracket arm length in px
const IDLE = 11; // bracket offset from the reticle center when unlocked
const PULL = 6; // max px the crosshair is pulled toward a locked element's center

/**
 * Calibrated crosshair reticle with magnetic corner-lock (§3.2).
 * Rendered DOM, positioned from the transient store inside gsap.ticker: zero React
 * re-renders while the pointer moves.
 */
function Reticle() {
  const root = useRef<HTMLDivElement>(null);
  const telemetry = useRef<HTMLSpanElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const brackets = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    bump('cursorCommits');
  });

  useEffect(() => {
    const html = document.documentElement;
    html.classList.add('has-reticle');

    const pos = { x: -100, y: -100 };
    const lockState = { t: 0 };
    let locked: HTMLElement | null = null;
    let lockTween: gsap.core.Tween | null = null;
    let lastTelemetry = '';
    let visible = false;

    const setLock = (el: HTMLElement | null) => {
      if (el === locked) return;
      locked = el ?? locked; // keep the last rect while collapsing
      lockTween?.kill();
      lockTween = gsap.to(lockState, {
        t: el ? 1 : 0,
        duration: 0.35,
        ease: EASE.expo,
        onComplete: () => {
          if (!el) locked = null;
        },
      });
      if (el) {
        locked = el;
        audio.tick();
      }
    };

    const onOver = (e: PointerEvent) => {
      const t = e.target as Element | null;
      const mag = t?.closest<HTMLElement>('[data-magnetic]') ?? null;
      setLock(mag);
      const kind = t?.closest<HTMLElement>('[data-cursor]')?.dataset.cursor;
      if (label.current) label.current.textContent = (kind && LABELS[kind]) || '';
    };
    const onLeaveDoc = () => {
      visible = false;
      if (root.current) root.current.style.opacity = '0';
      setLock(null);
    };
    const onEnterDoc = () => {
      visible = true;
    };

    document.addEventListener('pointerover', onOver);
    document.documentElement.addEventListener('pointerleave', onLeaveDoc);
    document.documentElement.addEventListener('pointerenter', onEnterDoc);

    const corners: [number, number][] = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ];

    const tick = () => {
      const c = sebraStore.getState().cursorPosition;
      if (c.x === 0 && c.y === 0) return;
      if (!visible) {
        visible = true;
        pos.x = c.x;
        pos.y = c.y;
      }
      const lt = lockState.t;
      const rect = locked && lt > 0 ? locked.getBoundingClientRect() : null;

      let tx = c.x;
      let ty = c.y;
      if (rect) {
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = cx - c.x;
        const dy = cy - c.y;
        const d = Math.hypot(dx, dy) || 1;
        const pull = Math.min(PULL, d) * lt;
        tx += (dx / d) * pull;
        ty += (dy / d) * pull;
      }
      pos.x = lerp(pos.x, tx, 0.25);
      pos.y = lerp(pos.y, ty, 0.25);

      const r = root.current;
      if (r) {
        r.style.opacity = '1';
        r.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      }

      for (let i = 0; i < 4; i++) {
        const b = brackets.current[i];
        if (!b) continue;
        const [sx, sy] = corners[i];
        const idleX = pos.x + sx * IDLE;
        const idleY = pos.y + sy * IDLE;
        const lockX = rect ? (sx < 0 ? rect.left - 4 : rect.right + 4) : idleX;
        const lockY = rect ? (sy < 0 ? rect.top - 4 : rect.bottom + 4) : idleY;
        const x = lerp(idleX, lockX, lt) - (sx > 0 ? ARM : 0);
        const y = lerp(idleY, lockY, lt) - (sy > 0 ? ARM : 0);
        b.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }

      const text = `X ${pad4(c.x)} · Y ${pad4(c.y)}`;
      if (text !== lastTelemetry && telemetry.current) {
        telemetry.current.textContent = text;
        lastTelemetry = text;
      }
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      lockTween?.kill();
      document.removeEventListener('pointerover', onOver);
      document.documentElement.removeEventListener('pointerleave', onLeaveDoc);
      document.documentElement.removeEventListener('pointerenter', onEnterDoc);
      html.classList.remove('has-reticle');
    };
  }, []);

  const bracketSides = ['border-t border-l', 'border-t border-r', 'border-b border-r', 'border-b border-l'];

  return (
    <>
      {bracketSides.map((sides, i) => (
        <div
          key={sides}
          ref={(el) => {
            brackets.current[i] = el;
          }}
          className={`pointer-events-none fixed top-0 left-0 z-30 size-2 border-ink will-change-transform ${sides}`}
          style={{ transform: 'translate3d(-100px,-100px,0)' }}
        />
      ))}
      <div
        ref={root}
        className="pointer-events-none fixed top-0 left-0 z-30 opacity-0 will-change-transform"
        style={{ transform: 'translate3d(-100px,-100px,0)' }}
      >
        {/* Crosshair: four 1px arms with a center gap, plus a 3px signal dot. */}
        <span className="absolute top-[-0.5px] left-[-11px] h-px w-[7px] bg-ink" />
        <span className="absolute top-[-0.5px] left-[4px] h-px w-[7px] bg-ink" />
        <span className="absolute top-[-11px] left-[-0.5px] h-[7px] w-px bg-ink" />
        <span className="absolute top-[4px] left-[-0.5px] h-[7px] w-px bg-ink" />
        <span className="absolute top-[-1.5px] left-[-1.5px] size-[3px] bg-signal" />
        <span className="mono absolute top-[14px] left-[16px] whitespace-nowrap text-mono-xs text-slate">
          <span ref={telemetry} />
          <span ref={label} className="ml-3 text-ink" />
        </span>
      </div>
    </>
  );
}

export function Cursor() {
  const isTouch = useIsTouch();
  return isTouch ? null : <Reticle />;
}
