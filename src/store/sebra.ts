import { createStore } from 'zustand/vanilla';
import { subscribeWithSelector } from 'zustand/middleware';
import { useStore } from 'zustand';
import type { PillarId, ViewMode } from '@/types/sebra';

/**
 * The one Zustand store (CLAUDE.md §2.2) and the only bridge between DOM and WebGL.
 *
 * Discrete fields may be selected in React with `useSebra`.
 * Transient fields (scroll*, cursor*) are written every frame and must only be read
 * via `sebraStore.getState()` inside rAF / useFrame / gsap.ticker callbacks.
 */
export interface SebraState {
  // Discrete
  currentRoute: string;
  routeQuery: string; // the query string of the current URL, without the leading "?"
  activePillar: PillarId | null;
  viewMode: ViewMode;
  focusedCardId: string | null;
  audioEnabled: boolean;
  bootProgress: number;
  sceneReady: boolean;
  bootComplete: boolean; // preloader finished and dismissed
  diving: boolean; // threshold → systems camera dive in progress
  zoomPillar: PillarId | null; // constellation → editorial camera zoom target
  menuOpen: boolean; // full-screen navigation (below lg)
  dispatchCount: number; // intake briefs delivered this session; each one fires lock()
  // Transient (never select these in React)
  scrollProgress: number;
  scrollVelocity: number;
  cursorPosition: { x: number; y: number; nx: number; ny: number };
  /** Runway tilt + layout. `t` is tweened by the runway DOM timeline; layout is measured by Runway. */
  runway: RunwayState;
  /** How many stage windows (transparent sections) are near the viewport; 0 pauses the canvas. */
  stageWindows: number;
  // Actions
  setRoute(route: string): void;
  setRouteQuery(query: string): void;
  setViewMode(m: ViewMode): void;
  setActivePillar(p: PillarId | null): void;
  focusCard(id: string | null): void;
  toggleAudio(): void;
  setAudioEnabled(on: boolean): void;
  setBootProgress(p: number): void;
  setSceneReady(ready: boolean): void;
  setBootComplete(): void;
  setDiving(diving: boolean): void;
  zoomToPillar(id: PillarId): void;
  finishZoom(): void;
  setMenuOpen(open: boolean): void;
  markDispatched(): void;
}

export interface RunwayState {
  t: number; // 0 flat editorial … 1 tilted blueprint
  height: number; // column height, px
  colWidth: number; // content column width, px
  openers: { id: PillarId; v: number }[]; // pillar opener offsets from column top
  version: number; // bumps when layout is re-measured
}

export const sebraStore = createStore<SebraState>()(
  subscribeWithSelector((set) => ({
    currentRoute: '/',
    routeQuery: '',
    activePillar: null,
    viewMode: 'constellation',
    focusedCardId: null,
    audioEnabled: true,
    bootProgress: 0,
    sceneReady: false,
    bootComplete: false,
    diving: false,
    zoomPillar: null,
    menuOpen: false,
    dispatchCount: 0,

    scrollProgress: 0,
    scrollVelocity: 0,
    // Stable object, mutated in place by the single pointer producer.
    cursorPosition: { x: 0, y: 0, nx: 0, ny: 0 },
    runway: { t: 0, height: 0, colWidth: 720, openers: [], version: 0 },
    stageWindows: 0,

    setRoute: (currentRoute) => set({ currentRoute }),
    setRouteQuery: (routeQuery) => set({ routeQuery }),
    setViewMode: (viewMode) => set({ viewMode }),
    setActivePillar: (activePillar) => set({ activePillar }),
    focusCard: (focusedCardId) => set({ focusedCardId }),
    toggleAudio: () => set((s) => ({ audioEnabled: !s.audioEnabled })),
    setAudioEnabled: (audioEnabled) => set({ audioEnabled }),
    setBootProgress: (bootProgress) => set({ bootProgress: Math.max(0, Math.min(100, bootProgress)) }),
    setSceneReady: (sceneReady) => set({ sceneReady }),
    setBootComplete: () => set({ bootComplete: true }),
    setDiving: (diving) => set({ diving }),
    zoomToPillar: (id) => set({ zoomPillar: id, activePillar: id }),
    finishZoom: () => set({ zoomPillar: null, viewMode: 'editorial' }),
    setMenuOpen: (menuOpen) => set({ menuOpen }),
    markDispatched: () => set((s) => ({ dispatchCount: s.dispatchCount + 1 })),
  })),
);

type TransientKey = 'scrollProgress' | 'scrollVelocity' | 'cursorPosition' | 'runway' | 'stageWindows';
type DiscreteState = Omit<SebraState, TransientKey>;

/**
 * React hook for discrete fields only. The selector receives a state type without the
 * transient fields, so `useSebra(s => s.scrollProgress)` is a type error.
 */
export function useSebra<T>(selector: (s: DiscreteState) => T): T {
  return useStore(sebraStore, selector as (s: SebraState) => T);
}

/** Write the transient scroll fields (Lenis is the only producer). */
export function writeScroll(progress: number, velocity: number) {
  // Direct mutation: transient fields notify no React subscribers.
  const s = sebraStore.getState();
  s.scrollProgress = progress;
  s.scrollVelocity = velocity;
}

/** Write the transient cursor fields in place (the pointer listener is the only producer). */
export function writeCursor(x: number, y: number, w: number, h: number) {
  const c = sebraStore.getState().cursorPosition;
  c.x = x;
  c.y = y;
  c.nx = (x / w) * 2 - 1;
  c.ny = -((y / h) * 2 - 1);
}

/** A stage window entered (+1) or left (-1) the viewport. StageWindow is the only producer. */
export function countStageWindow(delta: 1 | -1) {
  const s = sebraStore.getState();
  s.stageWindows = Math.max(0, s.stageWindows + delta);
}
