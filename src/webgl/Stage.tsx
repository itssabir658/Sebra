'use client';
import { useEffect } from 'react';
import { Canvas, advance, useThree } from '@react-three/fiber';
import { gsap } from '@/lib/gsap';
import { isRunwayRoute } from '@/lib/runway';
import { SceneDirector } from '@/webgl/SceneDirector';
import { palette } from '@/webgl/utils/palette';
import { prewarm } from '@/webgl/utils/prewarm';
import { sebraStore } from '@/store/sebra';
import { useIsTouch } from '@/hooks/useIsTouch';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { DEBUG, bump, debugBag } from '@/lib/debug';

/** Debug: keep the compiled-program count current so the checkpoint can detect late compiles. */
function ProgramCounter() {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const id = window.setInterval(() => {
      const bag = debugBag();
      if (bag && sebraStore.getState().sceneReady) bag.programs = gl.info.programs?.length ?? 0;
    }, 500);
    return () => window.clearInterval(id);
  }, [gl]);
  return null;
}

/** Frames kept running after the last stage window leaves, so the final state is drawn. */
const TAIL_FRAMES = 12;

/**
 * The canvas renders from gsap.ticker, after Lenis has written the scroll position for
 * the frame, so the DOM runway and the WebGL floor always use the same inputs (§4.3).
 *
 * Paused while the tab is hidden, and on editorial sheets while every stage window is
 * out of reach: panels cover the canvas then, so there is nothing to draw (§2.4).
 */
function TickerLoop() {
  useEffect(() => {
    let tail = TAIL_FRAMES;
    const tick = (time: number) => {
      if (document.hidden) return;
      const s = sebraStore.getState();
      const live = s.stageWindows > 0 || !s.bootComplete || s.diving || isRunwayRoute(s.currentRoute);
      if (live) tail = TAIL_FRAMES;
      else if (tail <= 0) return;
      else tail -= 1;
      // gsap's ticker time is in seconds, which is what R3F's clock (and every
      // useFrame delta) expects when the loop is advanced by hand.
      advance(time);
      if (DEBUG) bump('frames');
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);
  return null;
}

/** Shader pre-warm, then report the stage ready on the following frame. */
function Prewarm() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    const { setBootProgress, setSceneReady } = sebraStore.getState();
    setBootProgress(60);
    prewarm(gl, scene, camera);
    setBootProgress(90);
    // Report ready only after a real frame has rendered with every program compiled.
    const id = requestAnimationFrame(() => {
      const bag = debugBag();
      if (bag) bag.programs = gl.info.programs?.length ?? 0;
      setBootProgress(100);
      setSceneReady(true);
    });
    return () => cancelAnimationFrame(id);
  }, [gl, scene, camera]);
  return null;
}

/**
 * The single persistent <Canvas/> (§2.1). Mounted once in the root layout and never
 * unmounted across route changes. Client-only.
 *
 * Phase 1 decisions: `flat` (no tone mapping, so token hex values render exactly) and
 * sRGB output (not `linear`), so the canvas clear color matches the CSS obsidian.
 */
export default function Stage() {
  const isTouch = useIsTouch();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    bump('stageMounts');
    sebraStore.getState().setBootProgress(30);
  }, []);

  return (
    <div aria-hidden data-stage-root className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <Canvas
        flat
        frameloop="never"
        dpr={isTouch ? 1 : [1, 1.5]}
        gl={{ antialias: false, powerPreference: 'high-performance', alpha: false }}
        camera={{ fov: 35, position: [0, 0, 12], near: 0.1, far: 200 }}
        eventSource={typeof document !== 'undefined' ? document.body : undefined}
        eventPrefix="client"
      >
        <color attach="background" args={[palette.obsidian]} />
        <SceneDirector reducedMotion={reducedMotion} compact={isTouch} />
        <Prewarm />
        <TickerLoop />
        {DEBUG ? <ProgramCounter /> : null}
      </Canvas>
    </div>
  );
}
