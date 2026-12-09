'use client';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import '@/webgl/materials/MonolithMaterial';
import '@/webgl/materials/HairlineMaterial';
import type { HairlineMaterialImpl } from '@/webgl/materials/HairlineMaterial';

const SIZE: [number, number, number] = [1.6, 3.6, 0.36];
const GHOST_OFFSET = 0.045; // "a few mm" at 1 unit ≈ 1 m
const SPIN = THREE.MathUtils.degToRad(1.5); // < 2°/s (§4.2)

interface Props {
  register: (m: THREE.ShaderMaterial | null) => void;
  reducedMotion: boolean;
}

/**
 * Obsidian monolith (§4.2): glass slab with a fresnel edge shader and a hairline
 * wireframe ghost offset by a few mm. Rotates slowly; cursor reaction is camera
 * parallax only (SceneDirector).
 */
export function Monolith({ register, reducedMotion }: Props) {
  const spin = useRef<THREE.Group>(null);
  const body = useRef<THREE.ShaderMaterial & { uniforms: { uTime: { value: number } } }>(null);

  const box = useMemo(() => new THREE.BoxGeometry(...SIZE), []);
  const edges = useMemo(() => new THREE.EdgesGeometry(box), [box]);

  useFrame((_, dt) => {
    if (spin.current && !reducedMotion) spin.current.rotation.y += SPIN * Math.min(dt, 0.05);
    if (body.current) body.current.uniforms.uTime.value += dt;
  });

  return (
    <group ref={spin} rotation={[0, 0.5, 0]}>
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
