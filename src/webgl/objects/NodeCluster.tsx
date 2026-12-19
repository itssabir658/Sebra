'use client';
import { forwardRef, useMemo } from 'react';
import * as THREE from 'three';
import { buildCluster } from '@/webgl/utils/constellation';
import { boxSegments, crossMarks } from '@/webgl/utils/geometry';
import '@/webgl/materials/HairlineMaterial';
import type { HairlineMaterialImpl } from '@/webgl/materials/HairlineMaterial';

export interface NodeClusterMaterials {
  edges: HairlineMaterialImpl | null;
  nodes: HairlineMaterialImpl | null;
}

interface Props {
  count: number;
  seed: number;
  register: (m: THREE.ShaderMaterial | null) => void;
  onMaterials?: (m: Partial<NodeClusterMaterials>) => void;
  /** Size of a node marker relative to the unit cluster radius. */
  mark?: number;
}

/**
 * One pillar cluster: hub, capability nodes, hairline edges. Unit radius; scale it
 * with the parent group. Used by the constellation and the runway openers.
 */
export const NodeCluster = forwardRef<THREE.Group, Props>(function NodeCluster(
  { count, seed, register, onMaterials, mark = 0.045 },
  ref,
) {
  const { edges, nodes, hub } = useMemo(() => {
    const c = buildCluster(count, seed);
    const e = new THREE.BufferGeometry();
    e.setAttribute('position', new THREE.Float32BufferAttribute(c.edges, 3));
    const hubPts: number[] = [];
    boxSegments(hubPts, [-0.06, -0.06, -0.06], [0.06, 0.06, 0.06]);
    const h = new THREE.BufferGeometry();
    h.setAttribute('position', new THREE.Float32BufferAttribute(hubPts, 3));
    return { edges: e, nodes: crossMarks(c.nodes, mark), hub: h };
  }, [count, seed, mark]);

  return (
    <group ref={ref}>
      <lineSegments geometry={edges} renderOrder={3}>
        <hairlineMaterial
          ref={(m: HairlineMaterialImpl | null) => {
            register(m);
            onMaterials?.({ edges: m });
          }}
          uOpacity={0.06}
        />
      </lineSegments>
      <lineSegments geometry={nodes} renderOrder={3}>
        <hairlineMaterial
          ref={(m: HairlineMaterialImpl | null) => {
            register(m);
            onMaterials?.({ nodes: m });
          }}
          uOpacity={0.22}
        />
      </lineSegments>
      <lineSegments geometry={hub} renderOrder={3}>
        <hairlineMaterial ref={register} uOpacity={0.4} />
      </lineSegments>
    </group>
  );
});
