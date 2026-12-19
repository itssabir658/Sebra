'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap, EASE, DUR } from '@/lib/gsap';
import { sebraStore } from '@/store/sebra';
import { getLenis } from '@/lib/scroll';
import { pillars, systemsCopy, type PillarCard } from '@/content/pillars';
import { HairlineButton } from '@/components/ui/HairlineButton';
import { TILT_DEG } from '@/lib/runway';
import { REDUCED_MOTION_QUERY } from '@/hooks/useReducedMotion';

const allCards = pillars.flatMap((p) => p.cards.map((c) => ({ ...c, pillar: p })));

/**
 * Card snap inspection (§4.3): FLIP from the card's projected rect on the tilted runway
 * to an upright, front-and-center panel. Backdrop dims, Lenis stops. Esc / [ BACK ]
 * reverses. `focusedCardId` drives lock() via the store (Instruments).
 */
export function CardInspector() {
  const [card, setCard] = useState<(PillarCard & { pillar: (typeof pillars)[number] }) | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const source = useRef<HTMLElement | null>(null);
  const closing = useRef(false);

  useEffect(
    () =>
      sebraStore.subscribe(
        (s) => s.focusedCardId,
        (id) => {
          if (id) setCard(allCards.find((c) => c.id === id) ?? null);
        },
      ),
    [],
  );

  // Close when leaving blueprint for any reason.
  useEffect(
    () =>
      sebraStore.subscribe(
        (s) => s.viewMode,
        (m) => {
          if (m !== 'blueprint' && sebraStore.getState().focusedCardId) close(true);
        },
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const flipFrom = () => {
    const src = source.current?.getBoundingClientRect();
    const end = panel.current!.getBoundingClientRect();
    if (!src) return { x: 0, y: 40, scaleX: 1, scaleY: 1, rotateX: 0, opacity: 0 };
    return {
      x: src.left - end.left,
      y: src.top - end.top,
      scaleX: src.width / end.width,
      scaleY: src.height / end.height,
      rotateX: TILT_DEG * 0.6,
    };
  };

  useLayoutEffect(() => {
    if (!card || !panel.current) return;
    closing.current = false;
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    source.current = document.querySelector<HTMLElement>(`[data-card="${card.id}"]`);
    getLenis()?.stop();
    if (source.current) source.current.style.visibility = 'hidden';
    if (reduced) {
      gsap.set(backdrop.current, { opacity: 1 });
      return;
    }
    gsap.fromTo(backdrop.current, { opacity: 0 }, { opacity: 1, duration: DUR.ui, ease: EASE.expo });
    gsap.fromTo(
      panel.current,
      { ...flipFrom(), transformOrigin: '0 0', transformPerspective: 1400 },
      { x: 0, y: 0, scaleX: 1, scaleY: 1, rotateX: 0, opacity: 1, duration: DUR.section, ease: EASE.expo },
    );
    panel.current.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
  }, [card]);

  function close(instant = false) {
    if (closing.current || !panel.current) return;
    closing.current = true;
    const reduced = instant || window.matchMedia(REDUCED_MOTION_QUERY).matches;
    const finish = () => {
      if (source.current) {
        source.current.style.visibility = '';
        // Hand focus back to the card it came from (focusable while in blueprint mode).
        const held = document.activeElement;
        if (!held || held === document.body || panel.current?.contains(held)) source.current.focus({ preventScroll: true });
      }
      source.current = null;
      setCard(null);
      sebraStore.getState().focusCard(null);
      getLenis()?.start();
    };
    if (reduced) return finish();
    gsap.to(backdrop.current, { opacity: 0, duration: DUR.ui, ease: EASE.expo });
    gsap.to(panel.current, { ...flipFrom(), duration: DUR.ui, ease: EASE.out, onComplete: finish });
  }

  useEffect(() => {
    if (!card) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      // The dialog has one control, so Tab stays on it.
      if (e.key === 'Tab') {
        e.preventDefault();
        panel.current?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card]);

  if (!card) return null;
  return (
    <div className="fixed inset-0 z-[12] flex items-center justify-center" role="dialog" aria-modal aria-label={card.title}>
      <div ref={backdrop} className="pointer-events-auto absolute inset-0 bg-obsidian/85" onClick={() => close()} />
      <div
        ref={panel}
        data-inspector={card.id}
        className="pointer-events-auto relative w-[min(560px,90vw)] border border-hairline-strong bg-plate p-8"
      >
        <p className="mono text-mono-xs text-slate">{`${card.pillar.id} // ${card.pillar.title}`}</p>
        <p className="mono mt-6 text-mono-xs text-slate">{card.id.replace('-', '.')}</p>
        <h3 className="heading-3 mt-3 text-ink">{card.title}</h3>
        <p className="lead mt-4 text-mist">{card.body}</p>
        <ul className="mono mt-8 grid grid-cols-3 gap-2 border-t border-hairline pt-4 text-mono-xs text-ink">
          {card.spec.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <div className="mt-10">
          <HairlineButton onClick={() => close()}>{systemsCopy.toggles.back}</HairlineButton>
        </div>
      </div>
    </div>
  );
}
