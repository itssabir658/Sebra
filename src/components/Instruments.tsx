'use client';
import { useEffect } from 'react';
import { gsap } from '@/lib/gsap';
import { initScroll, destroyScroll } from '@/lib/scroll';
import { audio } from '@/lib/audio';
import { sebraStore, writeCursor } from '@/store/sebra';
import { REDUCED_MOTION_QUERY } from '@/hooks/useReducedMotion';
import { DEBUG } from '@/lib/debug';

const STORAGE_KEY = 'sebra:audio';

/**
 * Non-visual wiring, mounted once in the root layout:
 * - Lenis ⇄ GSAP ticker bridge (only producer of scroll fields)
 * - pointer listener (only producer of cursor fields)
 * - audio unlock on first gesture, preference persistence, store-driven lock(),
 *   click() on controls, scroll-reactive drone
 */
export function Instruments() {
  useEffect(() => {
    initScroll();
    // Tells the failsafe in <head> that hydration arrived (layout.tsx).
    (window as unknown as { __SEBRA_ALIVE__?: boolean }).__SEBRA_ALIVE__ = true;
    if (DEBUG) (window as unknown as { __SEBRA_STORE__: typeof sebraStore }).__SEBRA_STORE__ = sebraStore;

    // Cursor producer: mutate the transient object in place, never set React state.
    const onMove = (e: PointerEvent) => writeCursor(e.clientX, e.clientY, window.innerWidth, window.innerHeight);
    window.addEventListener('pointermove', onMove, { passive: true });

    // Audio preference.
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved !== null) sebraStore.getState().setAudioEnabled(saved === '1');
    } catch {}
    const reduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
    audio.setDroneAllowed(!reduced);
    audio.setEnabled(sebraStore.getState().audioEnabled);

    const unlock = () => {
      audio.unlock();
      audio.setEnabled(sebraStore.getState().audioEnabled);
    };
    window.addEventListener('pointerdown', unlock, { capture: true });
    window.addEventListener('keydown', unlock, { capture: true });

    const onClick = (e: MouseEvent) => {
      const t = e.target as Element | null;
      if (t?.closest('[data-magnetic], a, button, summary')) audio.click();
    };
    document.addEventListener('click', onClick);

    const unsubAudio = sebraStore.subscribe(
      (s) => s.audioEnabled,
      (on) => {
        audio.setEnabled(on);
        try {
          window.localStorage.setItem(STORAGE_KEY, on ? '1' : '0');
        } catch {}
      },
    );
    // lock() is fired by store transitions, not by components (§3.3).
    const unsubMode = sebraStore.subscribe((s) => s.viewMode, () => audio.lock());
    const unsubFocus = sebraStore.subscribe((s) => s.focusedCardId, () => audio.lock());
    const unsubDive = sebraStore.subscribe((s) => s.diving, (d) => d && audio.lock());
    const unsubMenu = sebraStore.subscribe((s) => s.menuOpen, () => audio.lock());
    const unsubDispatch = sebraStore.subscribe((s) => s.dispatchCount, () => audio.lock());

    const drone = () => audio.updateDrone(sebraStore.getState().scrollVelocity);
    gsap.ticker.add(drone);

    return () => {
      gsap.ticker.remove(drone);
      unsubAudio();
      unsubMode();
      unsubFocus();
      unsubDive();
      unsubMenu();
      unsubDispatch();
      document.removeEventListener('click', onClick);
      window.removeEventListener('pointerdown', unlock, { capture: true });
      window.removeEventListener('keydown', unlock, { capture: true });
      window.removeEventListener('pointermove', onMove);
      destroyScroll();
    };
  }, []);

  return null;
}
