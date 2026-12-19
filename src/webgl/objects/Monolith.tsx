'use client';
import { useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { damp } from '@/lib/math';
import '@/webgl/materials/MonolithMaterial';
import '@/webgl/materials/HairlineMaterial';
import type { HairlineMaterialImpl } from '@/webgl/materials/HairlineMaterial';

const SIZE: [number, number, number] = [1.6, 3.6, 0.36];
const GHOST_OFFSET = 0.045; // "a few mm" at 1 unit ≈ 1 m
const SPIN = THREE.MathUtils.degToRad(1.5); // < 2°/s at rest (§4.2)
const REST_YAW = 0.5; // the three-quarter view the slab settles on when held

/** Written by the scene every frame; read here. */
export interface MonolithDrive {
  spin: number; // rest spin multiplier, 0 = hold still
  boost: number; // extra angular velocity from scrolling, rad/s
}

interface Props {
  register: (m: THREE.ShaderMaterial | null) => void;
  reducedMotion: boolean;
  drive: RefObject<MonolithDrive>;
}

/**
 * Obsidian monolith (§4.2): glass slab with a fresnel edge shader and a hairline
 * wireframe ghost offset by a few mm. Rotates slowly, turns with the scroll, and
 * settles on its resting view when a sheet holds it still. Cursor reaction is camera
 * parallax only (SceneDirector).
 */
export function Monolith({ register, reducedMotion, drive }: Props) {
  const spin = useRef<THREE.Group>(null);
  const body = useRef<THREE.ShaderMaterial & { uniforms: { uTime: { value: number } } }>(null);

  const box = useMemo(() => new THREE.BoxGeometry(...SIZE), []);
  const edges = useMemo(() => new THREE.EdgesGeometry(box), [box]);

  useFrame((_, dt) => {
    const step = Math.min(dt, 0.05);
    const g = spin.current;
    if (g && !reducedMotion) {
      const { spin: rate, boost } = drive.current;
      if (rate < 0.02) {
        // The slab looks the same every half turn, so settle on the nearest one.
        const rest = Math.round((g.rotation.y - REST_YAW) / Math.PI) * Math.PI + REST_YAW;
        g.rotation.y = damp(g.rotation.y, rest, 2.5, step);
      } else {
        g.rotation.y += (SPIN * rate + boost) * step;
      }
    }
    if (body.current) body.current.uniforms.uTime.value += step;
  });

  return (
    <group ref={spin} rotation={[0, REST_YAW, 0]}>
      <mesh geometry={box}>
        <monolithMaterial
          ref={(m: THREE.ShaderMaterial | null) => {
            body.current = m as typeof body.current;
            register(m);
          }}
        />
      </mesh>
      <lineSegments geometry={edges} position={[GHOST_OFFSET, GHOST_OFFSET, GHOST_OFFSET]}>
        <hairlineMaterial ref={(m: HairlineMaterialImpl | null) => register(m)} uOpacity={0.12} />
      </lineSegments>
      <lineSegments geometry={edges}>
        <hairlineMaterial ref={(m: HairlineMaterialImpl | null) => register(m)} uOpacity={0.06} />
      </lineSegments>
    </group>
  );
}
