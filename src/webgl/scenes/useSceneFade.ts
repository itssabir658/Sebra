import { useRef } from 'react';
import type { HairlineMaterialImpl } from '@/webgl/materials/HairlineMaterial';

/** Collects a scene's hairline materials so SceneDirector can drive one dissolve uniform. */
export function useSceneMaterials() {
  const mats = useRef<HairlineMaterialImpl[]>([]);
  const register = (m: HairlineMaterialImpl | null) => {
    if (m && !mats.current.includes(m)) mats.current.push(m);
  };
  return { mats, register };
}
