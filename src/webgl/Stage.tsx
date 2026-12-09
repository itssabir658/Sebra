'use client';
import { useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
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

/** Pause rendering while the tab is hidden (§2.3). */
function VisibilityGate() {
  const setFrameloop = useThree((s) => s.setFrameloop);
  useEffect(() => {
    const onVis = () => setFrameloop(document.hidden ? 'never' : 'always');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [setFrameloop]);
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
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <Canvas
        flat
        dpr={isTouch ? 1 : [1, 1.5]}
        gl={{ antialias: false, powerPreference: 'high-performance', alpha: false }}
        camera={{ fov: 35, position: [0, 0, 12], near: 0.1, far: 200 }}
        eventSource={typeof document !== 'undefined' ? document.body : undefined}
        eventPrefix="client"
      >
        <color attach="background" args={[palette.obsidian]} />
        <SceneDirector reducedMotion={reducedMotion} compact={isTouch} />
        <Prewarm />
        <VisibilityGate />
        {DEBUG ? <ProgramCounter /> : null}
      </Canvas>
    </div>
  );
}
