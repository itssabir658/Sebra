'use client';
import { useEffect, useRef } from 'react';
import { DEBUG, debugBag } from '@/lib/debug';
import { sebraStore } from '@/store/sebra';
import { audio } from '@/lib/audio';

/** Checkpoint readout, shown only with NEXT_PUBLIC_SEBRA_DEBUG=1. Writes text, never state. */
function Readout() {
  const el = useRef<HTMLPreElement>(null);
  useEffect(() => {
    const id = window.setInterval(() => {
      const d = debugBag();
      const s = sebraStore.getState();
      if (!el.current || !d) return;
      el.current.textContent = [
        `STAGE MOUNTS  ${d.stageMounts}`,
        `STAGE FRAMES  ${d.frames}`,
        `HUD COMMITS   ${d.hudCommits}`,
        `CURSOR COMMITS ${d.cursorCommits}`,
        `ROUTE         ${s.currentRoute}`,
        `MODE          ${s.viewMode}`,
        `BOOT          ${s.bootProgress}% ${s.sceneReady ? 'READY' : ''}`,
        `SCROLL        ${s.scrollProgress.toFixed(3)} v ${s.scrollVelocity.toFixed(1)}`,
        `AUDIO         ${audio.state}`,
      ].join('\n');
    }, 250);
    return () => window.clearInterval(id);
  }, []);
  return (
    <pre
      ref={el}
      data-sebra-debug
      className="mono pointer-events-none fixed right-4 bottom-4 border border-hairline bg-sheet p-3 text-mono-xs text-slate normal-case"
    />
  );
}

export function DebugReadout() {
  return DEBUG ? <Readout /> : null;
}
