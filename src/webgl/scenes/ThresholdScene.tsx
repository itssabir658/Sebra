'use client';
import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import type * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { sebraStore } from '@/store/sebra';
import { clamp, damp } from '@/lib/math';
import { isRunwayRoute } from '@/lib/runway';
import { useSceneMaterials } from '@/webgl/scenes/useSceneFade';
import type { SceneHandle, SceneProps } from '@/webgl/scenes/types';
import { crossMarks } from '@/webgl/utils/geometry';
import { HALF_HEIGHT } from '@/lib/freeCamera';
import { POSE_KEYS, poseFor, type MonolithPose } from '@/webgl/utils/monolithPose';
import { Monolith, type MonolithDrive } from '@/webgl/objects/Monolith';
import '@/webgl/materials/HairlineMaterial';

/** World position of the monolith this frame. SceneDirector aims the dive at it. */
export const monolithAnchor = { x: 0, y: 0 };

const SCROLL_TURN = 0.016; // rad/s of extra spin per unit of Lenis velocity
const MAX_TURN = 0.7; // rad/s, about 40°/s at a hard flick

/**
 * Threshold (§4.2): obsidian monolith, wireframe ghost and registration marks. The
 * monolith takes a pose per sheet (monolithPose.ts) and eases between them when the
 * route changes; the registration marks travel with it.
 */
export const ThresholdScene = forwardRef<SceneHandle, SceneProps>(function ThresholdScene(
  { reducedMotion },
  ref,
) {
  const group = useRef<THREE.Group>(null);
  const rig = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const pose = useRef<MonolithPose | null>(null);
  const drive = useRef<MonolithDrive>({ spin: 1, boost: 0 });
  const { mats, register } = useSceneMaterials();
  useImperativeHandle(ref, () => ({ group, materials: mats }), [mats]);

  const marks = useMemo(
    () =>
      crossMarks(
        [
          [-1.7, 2.5, 0],
          [1.7, 2.5, 0],
          [-1.7, -2.5, 0],
          [1.7, -2.5, 0],
        ],
        0.12,
      ),
    [],
  );

  useFrame((state, dt) => {
    const s = sebraStore.getState();
    const step = Math.min(dt, 1 / 20);
    const aspect = state.size.width / state.size.height;

    // On the runway the threshold scene is fading out (or mid-dive): hold the pose.
    if (!isRunwayRoute(s.currentRoute) || !pose.current) {
      const target = poseFor(s.currentRoute, aspect);
      const p = (pose.current ??= { ...target });
      for (const key of POSE_KEYS) p[key] = reducedMotion ? target[key] : damp(p[key], target[key], 3.2, step);
    }
    const p = pose.current;

    const x = p.fx * HALF_HEIGHT * aspect;
    const y = p.fy * HALF_HEIGHT;
    rig.current?.position.set(x, y, 0);
    if (body.current) {
      body.current.scale.set(p.scale, p.scale * p.squash, p.scale);
      body.current.rotation.z = p.roll;
    }
    monolithAnchor.x = x;
    monolithAnchor.y = y;

    const d = drive.current;
    d.spin = p.spin;
    d.boost = damp(d.boost, clamp(s.scrollVelocity * SCROLL_TURN, -MAX_TURN, MAX_TURN), 5, step);
  });

  return (
    <group ref={group} userData={{ sceneId: 'threshold' }}>
      <group ref={rig}>
        <group ref={body}>
          <Monolith register={register} reducedMotion={reducedMotion} drive={drive} />
        </group>
        <lineSegments geometry={marks}>
          <hairlineMaterial ref={register} uOpacity={0.12} />
        </lineSegments>
      </group>
    </group>
  );
});
