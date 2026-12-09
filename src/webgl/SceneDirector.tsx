'use client';
import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { sebraStore } from '@/store/sebra';
import type { SceneId, ViewMode } from '@/types/sebra';
import { damp, lerp } from '@/lib/math';
import { gsap, EASE, DUR } from '@/lib/gsap';
import { ThresholdScene, monolithX } from '@/webgl/scenes/ThresholdScene';
import { ConstellationScene } from '@/webgl/scenes/ConstellationScene';
import { BlueprintGridScene } from '@/webgl/scenes/BlueprintGridScene';
import type { SceneHandle } from '@/webgl/scenes/types';

/** Target opacity of every scene for a route + view mode (§2.1, §4.3). */
export function sceneTargets(route: string, mode: ViewMode): Record<SceneId, number> {
  const runway = route.startsWith('/systems') || route.startsWith('/work');
  if (!runway) return { threshold: 1, constellation: 0, blueprint: 0 };
  if (mode === 'constellation') return { threshold: 0, constellation: 1, blueprint: 0 };
  // Editorial dims to a faint static grid; blueprint shows it at full strength.
  return { threshold: 0, constellation: 0, blueprint: mode === 'editorial' ? 0.35 : 1 };
}

const SCENE_IDS: SceneId[] = ['threshold', 'constellation', 'blueprint'];
const CAM_Z = 12;
const DIVE_Z = 0.35; // just behind the monolith's front face

/**
 * Lives inside the single <Canvas/>. All scenes stay mounted; the director crossfades
 * them with one uniform per scene and hides fully faded ones (no remounts, no
 * recompiles). Camera parallax reads the transient cursor field, never React state.
 * The threshold → systems dive is the one WebGL timeline for `diving` (§2.2).
 */
export function SceneDirector({ reducedMotion, compact }: { reducedMotion: boolean; compact: boolean }) {
  const thresholdRef = useRef<SceneHandle>(null);
  const constellationRef = useRef<SceneHandle>(null);
  const blueprintRef = useRef<SceneHandle>(null);
  const fades = useRef<Record<SceneId, number>>({ threshold: 0, constellation: 0, blueprint: 0 });
  const dive = useRef({ t: 0 });
  const parallax = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const d = dive.current;
    return sebraStore.subscribe(
      (s) => s.diving,
      (diving) => {
        gsap.killTweensOf(d);
        if (reducedMotion) {
          d.t = 0; // instant cut
          return;
        }
        // In: camera dives into the monolith. Out: it pulls back and the
        // constellation resolves around it.
        gsap.to(d, diving ? { t: 1, duration: DUR.camera, ease: EASE.camera } : { t: 0, duration: DUR.camera, ease: EASE.expo });
      },
    );
  }, [reducedMotion]);

  useFrame((state, dt) => {
    const s = sebraStore.getState();
    const targets = sceneTargets(s.currentRoute, s.viewMode);
    const step = Math.min(dt, 1 / 20);

    const handles: Record<SceneId, SceneHandle | null> = {
      threshold: thresholdRef.current,
      constellation: constellationRef.current,
      blueprint: blueprintRef.current,
    };
    for (const id of SCENE_IDS) {
      const handle = handles[id];
      if (!handle) continue;
      const f = reducedMotion ? targets[id] : damp(fades.current[id], targets[id], 4, step);
      fades.current[id] = f;
      const group = handle.group.current;
      if (group) group.visible = f > 0.002;
      for (const m of handle.materials.current) m.uniforms.uFade.value = f;
    }

    // Gentle cursor parallax (disabled for reduced motion and on compact layouts).
    const c = s.cursorPosition;
    const still = reducedMotion || compact;
    parallax.current.x = damp(parallax.current.x, still ? 0 : c.nx * 0.35, 3, step);
    parallax.current.y = damp(parallax.current.y, still ? 0 : c.ny * 0.2, 3, step);

    const t = dive.current.t;
    const mx = monolithX(compact);
    const cam = state.camera;
    cam.position.set(lerp(parallax.current.x, mx, t), lerp(parallax.current.y, 0, t), lerp(CAM_Z, DIVE_Z, t));
    cam.lookAt(lerp(0, mx, t), 0, lerp(0, -10, t));
  });

  const props = { reducedMotion, compact };
  return (
    <>
      <ThresholdScene ref={thresholdRef} {...props} />
      <ConstellationScene ref={constellationRef} {...props} />
      <BlueprintGridScene ref={blueprintRef} {...props} />
    </>
  );
}
