'use client';
import { useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { SceneDirector } from '@/webgl/SceneDirector';
import { palette } from '@/webgl/utils/palette';
import { prewarm } from '@/webgl/utils/prewarm';
import { sebraStore } from '@/store/sebra';
import { useIsTouch } from '@/hooks/useIsTouch';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { bump } from '@/lib/debug';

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
    const id = requestAnimationFrame(() => {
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
        <SceneDirector reducedMotion={reducedMotion} />
        <Prewarm />
        <VisibilityGate />
      </Canvas>
    </div>
  );
}
