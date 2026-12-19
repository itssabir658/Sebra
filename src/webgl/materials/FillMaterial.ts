import { shaderMaterial } from '@react-three/drei';
import { extend, type ThreeElement } from '@react-three/fiber';
import { fillFragment, fillVertex } from '@/webgl/shaders/fill.glsl';

export const FillMaterial = shaderMaterial({ uFade: 1 }, fillVertex, fillFragment, (m) => {
  if (!m) return;
  m.transparent = true;
  m.depthWrite = false;
});

extend({ FillMaterial });

declare module '@react-three/fiber' {
  interface ThreeElements {
    fillMaterial: ThreeElement<typeof FillMaterial>;
  }
}
