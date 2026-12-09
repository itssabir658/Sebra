import { useCallback, useRef } from 'react';
import type * as THREE from 'three';

/** Any scene material that exposes the shared dissolve uniform. */
export type FadeMaterial = THREE.ShaderMaterial & { uniforms: { uFade: { value: number } } };

/** Collects a scene's materials so SceneDirector can drive one dissolve uniform. */
export function useSceneMaterials() {
  const mats = useRef<FadeMaterial[]>([]);
  const register = useCallback((m: THREE.ShaderMaterial | null) => {
    if (m && m.uniforms?.uFade && !mats.current.includes(m as FadeMaterial)) mats.current.push(m as FadeMaterial);
  }, []);
  return { mats, register };
}
