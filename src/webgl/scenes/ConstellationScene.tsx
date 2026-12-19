'use client';
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { useSceneMaterials } from '@/webgl/scenes/useSceneFade';
import type { SceneHandle, SceneProps } from '@/webgl/scenes/types';
import { NodeCluster, type NodeClusterMaterials } from '@/webgl/objects/NodeCluster';
import { clusterPlaces } from '@/webgl/utils/constellation';
import { CLUSTER_SCALE, LABEL_OFFSET, constellationFrame } from '@/lib/constellation';
import { pillars } from '@/content/pillars';
import { sebraStore } from '@/store/sebra';
import { audio } from '@/lib/audio';
import { damp, lerp } from '@/lib/math';
import type { PillarId } from '@/types/sebra';
import '@/webgl/materials/HairlineMaterial';

/** Active only while /systems shows the constellation and no zoom is running. */
const interactive = () => {
  const s = sebraStore.getState();
  return s.currentRoute.startsWith('/systems') && s.viewMode === 'constellation' && !s.zoomPillar && !s.diving;
};

/**
 * Constellation (§4.3 state 1): five pillar clusters of capability nodes linked by
 * hairline edges, mono labels, hover brighten + tick(), click to zoom into a pillar.
 * The clusters are laid out for the view (lib/constellation.ts): a ring in landscape,
 * fitted beside the index rail, a zigzag in portrait and a row on a phone held on
 * its side, so nothing is cut off by an edge or set on top of something else.
 */
export const ConstellationScene = forwardRef<SceneHandle, SceneProps>(function ConstellationScene(
  { reducedMotion },
  ref,
) {
  const group = useRef<THREE.Group>(null);
  const clusterRefs = useRef<(THREE.Group | null)[]>([]);
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const clusterMats = useRef<Partial<NodeClusterMaterials>[]>(pillars.map(() => ({})));
  const hover = useRef<number>(-1);
  const glow = useRef<number[]>(pillars.map(() => 0));
  const { mats, register } = useSceneMaterials();
  // Labels live in the stage root, not <body> (R3F's eventSource), so React never
  // reconciles them away and they're clipped with the canvas.
  const portal = useMemo(() => ({ current: document.querySelector<HTMLElement>('[data-stage-root]')! }), []);

  useImperativeHandle(
    ref,
    () => ({
      group,
      materials: mats,
      focusPoint: (id: PillarId, out: THREE.Vector3) => {
        const i = pillars.findIndex((p) => p.id === id);
        const g = clusterRefs.current[i];
        return g ? g.getWorldPosition(out) : out.set(0, 0, 0);
      },
    }),
    [mats],
  );

  // Laid out for the size of the view; a resize is the only thing that changes it.
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  const frame = useMemo(() => constellationFrame(width, height), [width, height]);
  const places = useMemo(() => clusterPlaces(pillars.length, frame), [frame]);
  const closed = frame.layout === 'ring'; // the column and the row are paths

  const ring = useMemo(() => {
    const pts: number[] = [];
    places.forEach((p, i) => {
      if (i + 1 < places.length || closed) pts.push(...p.at, ...places[(i + 1) % places.length].at);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, [places, closed]);
  useEffect(() => () => ring.dispose(), [ring]);

  useFrame((state, dt) => {
    const step = Math.min(dt, 0.05);
    if (group.current && !reducedMotion) {
      group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.08) * 0.12;
    }
    const fade = mats.current[0]?.uniforms.uFade.value ?? 0;
    const active = interactive();
    pillars.forEach((p, i) => {
      const s = sebraStore.getState();
      const lit = (active && hover.current === i) || s.activePillar === p.id && s.zoomPillar === p.id;
      glow.current[i] = damp(glow.current[i], lit ? 1 : 0, 10, step);
      const m = clusterMats.current[i];
      if (m.edges) m.edges.uniforms.uOpacity.value = lerp(0.06, 0.12, glow.current[i]);
      if (m.nodes) m.nodes.uniforms.uOpacity.value = lerp(0.22, 0.5, glow.current[i]);
      const label = labelRefs.current[i];
      if (label) {
        label.style.opacity = String(fade * lerp(0.55, 1, glow.current[i]));
        label.style.visibility = fade > 0.02 ? 'visible' : 'hidden';
      }
    });
  });

  const over = (i: number) => (e: ThreeEvent<PointerEvent>) => {
    if (!interactive()) return;
    e.stopPropagation();
    if (hover.current !== i) audio.tick();
    hover.current = i;
  };
  const out = (i: number) => () => {
    if (hover.current === i) hover.current = -1;
  };
  const click = (id: PillarId) => (e: ThreeEvent<MouseEvent>) => {
    if (!interactive()) return;
    e.stopPropagation();
    hover.current = -1;
    sebraStore.getState().zoomToPillar(id);
  };

  return (
    <group ref={group} userData={{ sceneId: 'constellation' }} position={[frame.shift, frame.rise, 0]} scale={frame.scale}>
      <lineSegments geometry={ring} renderOrder={2}>
        <hairlineMaterial ref={register} uOpacity={0.06} />
      </lineSegments>
      {pillars.map((p, i) => (
        <group key={p.id} position={places[i].at}>
          <group scale={CLUSTER_SCALE}>
            <NodeCluster
              ref={(g) => {
                clusterRefs.current[i] = g;
              }}
              count={p.capabilities.length}
              seed={i * 97 + 13}
              register={register}
              onMaterials={(m) => Object.assign(clusterMats.current[i], m)}
            />
          </group>
          {/* Opt-in 3D hit target (§2.1): invisible sphere around the cluster. */}
          <mesh onPointerOver={over(i)} onPointerOut={out(i)} onClick={click(p.id)}>
            <sphereGeometry args={[1.05, 12, 8]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
          </mesh>
          <Html portal={portal} position={[0, places[i].label * LABEL_OFFSET, 0]} center zIndexRange={[1, 0]} style={{ pointerEvents: 'none' }}>
            <div
              ref={(el) => {
                labelRefs.current[i] = el;
              }}
              className="mono whitespace-nowrap text-mono-xs text-ink"
              style={{ opacity: 0, visibility: 'hidden' }}
            >
              {frame.shortLabels ? (
                `${p.id} // ${p.short}`
              ) : (
                <>
                  {`${p.id} // ${p.title}`}
                  <span className="ml-2 text-slate">{String(p.capabilities.length).padStart(2, '0')} NODES</span>
                </>
              )}
            </div>
          </Html>
        </group>
      ))}
    </group>
  );
});
