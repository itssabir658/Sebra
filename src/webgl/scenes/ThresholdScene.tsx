'use client';
import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useSceneMaterials } from '@/webgl/scenes/useSceneFade';
import type { SceneHandle } from '@/webgl/scenes/types';
import { crossMarks } from '@/webgl/utils/geometry';
import '@/webgl/materials/HairlineMaterial';

/**
 * Phase 1 placeholder for the Threshold (§4.2): the monolith's bounding slab as a
 * hairline outline plus registration marks. Phase 2 replaces the slab with the
 * obsidian monolith and its wireframe ghost.
 */
export const ThresholdScene = forwardRef<SceneHandle>(function ThresholdScene(_, ref) {
  const group = useRef<THREE.Group>(null);
  const { mats, register } = useSceneMaterials();
  useImperativeHandle(ref, () => ({ group, materials: mats }), [mats]);

  const slab = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(1.6, 3.6, 0.36)), []);
  const marks = useMemo(
    () =>
      crossMarks(
        [
          [-3.2, 2.2, 0],
          [3.2, 2.2, 0],
          [-3.2, -2.2, 0],
          [3.2, -2.2, 0],
        ],
        0.12,
      ),
    [],
  );

  return (
    <group ref={group} userData={{ sceneId: 'threshold' }}>
      <lineSegments geometry={slab} rotation={[0, 0.35, 0]}>
        <hairlineMaterial ref={register} uOpacity={0.12} />
      </lineSegments>
      <lineSegments geometry={marks}>
        <hairlineMaterial ref={register} uOpacity={0.12} />
      </lineSegments>
    </group>
  );
});
