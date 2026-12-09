import * as THREE from 'three';
import { shaderMaterial } from '@react-three/drei';
import { extend, type ThreeElement } from '@react-three/fiber';
import { monolithFragment, monolithVertex } from '@/webgl/shaders/monolith.glsl';
import { palette } from '@/webgl/utils/palette';

export const MonolithMaterial = shaderMaterial(
  {
    uBase: new THREE.Color(palette.carbon),
    uEdge: new THREE.Color(palette.ink),
    uRim: 0.22,
    uFade: 1,
    uTime: 0,
  },
  monolithVertex,
  monolithFragment,
);

extend({ MonolithMaterial });

declare module '@react-three/fiber' {
  interface ThreeElements {
    monolithMaterial: ThreeElement<typeof MonolithMaterial>;
  }
}
