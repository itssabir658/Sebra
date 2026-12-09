import type { RefObject } from 'react';
import type * as THREE from 'three';
import type { FadeMaterial } from '@/webgl/scenes/useSceneFade';

export interface SceneHandle {
  group: RefObject<THREE.Group | null>;
  materials: RefObject<FadeMaterial[]>;
}

export interface SceneProps {
  reducedMotion: boolean;
  compact: boolean; // touch / narrow viewport layout
}
