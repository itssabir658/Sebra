/**
 * Phase 1 checkpoint instrumentation (§5). Counters live on window.__SEBRA__ so the
 * Playwright checkpoint script can read them. Enabled with NEXT_PUBLIC_SEBRA_DEBUG=1;
 * the counters are cheap enough that they are always collected.
 */
export const DEBUG = process.env.NEXT_PUBLIC_SEBRA_DEBUG === '1';

export interface SebraDebug {
  stageMounts: number;
  hudCommits: number;
  cursorCommits: number;
  pageCommits: number;
  /** Compiled shader programs (gl.info.programs.length); must not grow after boot. */
  programs: number;
  /** Canvas frames drawn; must stand still while no stage window is in reach (§2.4). */
  frames: number;
}

export function debugBag(): SebraDebug | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { __SEBRA__?: SebraDebug };
  w.__SEBRA__ ??= { stageMounts: 0, hudCommits: 0, cursorCommits: 0, pageCommits: 0, programs: 0, frames: 0 };
  return w.__SEBRA__;
}

export function bump(key: keyof SebraDebug) {
  const bag = debugBag();
  if (bag) bag[key]++;
}
