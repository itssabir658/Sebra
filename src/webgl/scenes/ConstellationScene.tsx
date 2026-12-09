'use client';
import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import type * as THREE from 'three';
import { useSceneMaterials } from '@/webgl/scenes/useSceneFade';
import type { SceneHandle, SceneProps } from '@/webgl/scenes/types';
import { crossMarks } from '@/webgl/utils/geometry';
import '@/webgl/materials/HairlineMaterial';

/**
 * Phase 1 placeholder for the Constellation (§4.3 state 1): five registration marks
 * where the pillar clusters will sit. Phase 3 builds the node network.
 */
export const ConstellationScene = forwardRef<SceneHandle, SceneProps>(function ConstellationScene(_, ref) {
  const group = useRef<THREE.Group>(null);
  const { mats, register } = useSceneMaterials();
  useImperativeHandle(ref, () => ({ group, materials: mats }), [mats]);

  const anchors = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
      pts.push([Math.cos(a) * 2.6, Math.sin(a) * 1.7, Math.sin(a * 2) * 0.6]);
    }
    return crossMarks(pts, 0.18);
  }, []);

  return (
    <group ref={group} userData={{ sceneId: 'constellation' }}>
      <lineSegments geometry={anchors}>
        <hairlineMaterial ref={register} uOpacity={0.12} />
      </lineSegments>
    </group>
  );
});
