'use client';
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { sebraStore } from '@/store/sebra';
import type { SceneId, ViewMode } from '@/types/sebra';
import { damp } from '@/lib/math';
import { ThresholdScene } from '@/webgl/scenes/ThresholdScene';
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

/**
 * Lives inside the single <Canvas/>. All scenes stay mounted; the director crossfades
 * them with one uniform per scene and hides fully faded ones (no remounts, no
 * recompiles). Camera parallax reads the transient cursor field, never React state.
 */
export function SceneDirector({ reducedMotion }: { reducedMotion: boolean }) {
  const thresholdRef = useRef<SceneHandle>(null);
  const constellationRef = useRef<SceneHandle>(null);
  const blueprintRef = useRef<SceneHandle>(null);
  const fades = useRef<Record<SceneId, number>>({ threshold: 0, constellation: 0, blueprint: 0 });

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

    // Gentle cursor parallax (disabled for reduced motion).
    const cam = state.camera;
    const c = s.cursorPosition;
    const tx = reducedMotion ? 0 : c.nx * 0.35;
    const ty = reducedMotion ? 0 : c.ny * 0.2;
    cam.position.x = damp(cam.position.x, tx, 3, step);
    cam.position.y = damp(cam.position.y, ty, 3, step);
    cam.lookAt(0, 0, 0);
  });

  return (
    <>
      <ThresholdScene ref={thresholdRef} />
      <ConstellationScene ref={constellationRef} />
      <BlueprintGridScene ref={blueprintRef} />
    </>
  );
}
