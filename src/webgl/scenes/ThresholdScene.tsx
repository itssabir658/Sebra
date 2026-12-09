'use client';
import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import type * as THREE from 'three';
import { useSceneMaterials } from '@/webgl/scenes/useSceneFade';
import type { SceneHandle, SceneProps } from '@/webgl/scenes/types';
import { crossMarks } from '@/webgl/utils/geometry';
import { Monolith } from '@/webgl/objects/Monolith';
import '@/webgl/materials/HairlineMaterial';

/** Where the monolith sits: right of the copy on desktop, centered behind it on compact. */
export const monolithX = (compact: boolean) => (compact ? 0 : 2.3);

/** Threshold (§4.2): obsidian monolith, wireframe ghost and registration marks. */
export const ThresholdScene = forwardRef<SceneHandle, SceneProps>(function ThresholdScene(
  { reducedMotion, compact },
  ref,
) {
  const group = useRef<THREE.Group>(null);
  const { mats, register } = useSceneMaterials();
  useImperativeHandle(ref, () => ({ group, materials: mats }), [mats]);

  const x = monolithX(compact);
  const marks = useMemo(
    () =>
      crossMarks(
        [
          [x - 2.4, 2.6, 0],
          [x + 2.4, 2.6, 0],
          [x - 2.4, -2.6, 0],
          [x + 2.4, -2.6, 0],
        ],
        0.12,
      ),
    [x],
  );

  return (
    <group ref={group} userData={{ sceneId: 'threshold' }}>
      <group position={[x, 0, 0]} scale={compact ? 0.8 : 1}>
        <Monolith register={register} reducedMotion={reducedMotion} />
      </group>
      <lineSegments geometry={marks}>
        <hairlineMaterial ref={register} uOpacity={0.12} />
      </lineSegments>
    </group>
  );
});
