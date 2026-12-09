import type { RefObject } from 'react';
import type * as THREE from 'three';
import type { HairlineMaterialImpl } from '@/webgl/materials/HairlineMaterial';

export interface SceneHandle {
  group: RefObject<THREE.Group | null>;
  materials: RefObject<HairlineMaterialImpl[]>;
}
