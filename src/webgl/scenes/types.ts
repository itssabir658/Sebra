import type { RefObject } from 'react';
import type * as THREE from 'three';
import type { FadeMaterial } from '@/webgl/scenes/useSceneFade';
import type { PillarId } from '@/types/sebra';

export interface SceneHandle {
  group: RefObject<THREE.Group | null>;
  materials: RefObject<FadeMaterial[]>;
  /** World-space point the camera should fly to for a pillar (constellation only). */
  focusPoint?: (id: PillarId, out: THREE.Vector3) => THREE.Vector3;
}

export interface SceneProps {
  reducedMotion: boolean;
  compact: boolean; // touch / narrow viewport layout
}
