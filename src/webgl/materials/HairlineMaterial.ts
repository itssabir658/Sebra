import * as THREE from 'three';
import { shaderMaterial } from '@react-three/drei';
import { extend, type ThreeElement } from '@react-three/fiber';
import { hairlineFragment, hairlineVertex } from '@/webgl/shaders/hairline.glsl';
import { palette, hairline } from '@/webgl/utils/palette';

export const HairlineMaterial = shaderMaterial(
  {
    uColor: new THREE.Color(palette.ink),
    uOpacity: hairline.strong as number,
    uFade: 1,
    uFogNear: 6,
    uFogFar: 40,
  },
  hairlineVertex,
  hairlineFragment,
  (m) => {
    if (!m) return;
    m.transparent = true;
    m.depthWrite = false;
  },
);

extend({ HairlineMaterial });

declare module '@react-three/fiber' {
  interface ThreeElements {
    hairlineMaterial: ThreeElement<typeof HairlineMaterial>;
  }
}

export type HairlineMaterialImpl = InstanceType<typeof HairlineMaterial> & {
  uniforms: { uFade: { value: number }; uOpacity: { value: number } };
};
