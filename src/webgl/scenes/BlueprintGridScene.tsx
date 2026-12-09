'use client';
import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import type * as THREE from 'three';
import { useSceneMaterials } from '@/webgl/scenes/useSceneFade';
import type { SceneHandle, SceneProps } from '@/webgl/scenes/types';
import { gridSegments } from '@/webgl/utils/geometry';
import '@/webgl/materials/HairlineMaterial';

/**
 * Phase 1 placeholder for the blueprint CAD grid (§4.3 state 3): minor/major hairline
 * grid on the floor plane. Phase 3 adds CSS-matched camera, depth markers and ticks.
 */
export const BlueprintGridScene = forwardRef<SceneHandle, SceneProps>(function BlueprintGridScene(_, ref) {
  const group = useRef<THREE.Group>(null);
  const { mats, register } = useSceneMaterials();
  useImperativeHandle(ref, () => ({ group, materials: mats }), [mats]);

  const minor = useMemo(() => gridSegments(40, 0.5), []);
  const major = useMemo(() => gridSegments(40, 2.5), []);

  return (
    <group ref={group} userData={{ sceneId: 'blueprint' }} position={[0, -2, 0]}>
      <lineSegments geometry={minor}>
        <hairlineMaterial ref={register} uOpacity={0.06} />
      </lineSegments>
      <lineSegments geometry={major}>
        <hairlineMaterial ref={register} uOpacity={0.12} />
      </lineSegments>
    </group>
  );
});
