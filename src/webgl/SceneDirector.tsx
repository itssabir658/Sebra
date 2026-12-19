'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { sebraStore } from '@/store/sebra';
import type { SceneId, ViewMode } from '@/types/sebra';
import { damp, lerp } from '@/lib/math';
import { gsap, EASE, DUR } from '@/lib/gsap';
import { isRunwayRoute } from '@/lib/runway';
import { ThresholdScene, monolithAnchor } from '@/webgl/scenes/ThresholdScene';
import { ConstellationScene } from '@/webgl/scenes/ConstellationScene';
import { BlueprintGridScene } from '@/webgl/scenes/BlueprintGridScene';
import type { SceneHandle } from '@/webgl/scenes/types';
import { CSS_CAM_Z, cssFov } from '@/webgl/utils/cameraMatchCss';
import { CAM_Z, FREE_FOV } from '@/lib/freeCamera';

/** Target opacity of every scene for a route + view mode (§2.1, §4.3). */
export function sceneTargets(route: string, mode: ViewMode): Record<SceneId, number> {
  if (!isRunwayRoute(route)) return { threshold: 1, constellation: 0, blueprint: 0 };
  if (mode === 'constellation') return { threshold: 0, constellation: 1, blueprint: 0 };
  // Editorial and blueprint share the runway floor; it dims itself by tilt.
  return { threshold: 0, constellation: 0, blueprint: 1 };
}

const SCENE_IDS: SceneId[] = ['threshold', 'constellation', 'blueprint'];
const DIVE_Z = 0.35; // just behind the monolith's front face
const ZOOM_DIST = 2.2; // camera distance from a cluster at the end of a zoom

/**
 * Lives inside the single <Canvas/>. All scenes stay mounted; the director crossfades
 * them with one uniform per scene and hides fully faded ones (no remounts, no
 * recompiles). It owns every camera move:
 * - free camera with cursor parallax (threshold, constellation)
 * - the threshold → systems dive (`diving`)
 * - the constellation → pillar zoom (`zoomPillar`)
 * - the CSS-matched runway camera (editorial, blueprint), blended in by `rw`
 */
export function SceneDirector({ reducedMotion, compact }: { reducedMotion: boolean; compact: boolean }) {
  const thresholdRef = useRef<SceneHandle>(null);
  const constellationRef = useRef<SceneHandle>(null);
  const blueprintRef = useRef<SceneHandle>(null);
  const fades = useRef<Record<SceneId, number>>({ threshold: 0, constellation: 0, blueprint: 0 });
  const dive = useRef({ t: 0 });
  const zoom = useRef({ t: 0, target: new THREE.Vector3() });
  const parallax = useRef({ x: 0, y: 0 });
  const rw = useRef(0);
  const lookAt = useRef(new THREE.Vector3());

  useEffect(() => {
    const d = dive.current;
    const z = zoom.current;
    const unDive = sebraStore.subscribe(
      (s) => s.diving,
      (diving) => {
        gsap.killTweensOf(d);
        if (reducedMotion) {
          d.t = 0; // instant cut
          return;
        }
        gsap.to(d, diving ? { t: 1, duration: DUR.camera, ease: EASE.camera } : { t: 0, duration: DUR.camera, ease: EASE.expo });
      },
    );
    const unZoom = sebraStore.subscribe(
      (s) => s.zoomPillar,
      (id) => {
        gsap.killTweensOf(z);
        if (!id) return;
        constellationRef.current?.focusPoint?.(id, z.target);
        const done = () => {
          sebraStore.getState().finishZoom();
          z.t = 0;
        };
        if (reducedMotion) return done();
        gsap.fromTo(z, { t: 0 }, { t: 1, duration: DUR.camera, ease: EASE.camera, onComplete: done });
      },
    );
    return () => {
      unDive();
      unZoom();
    };
  }, [reducedMotion]);

  useFrame((state, dt) => {
    const s = sebraStore.getState();
    const targets = sceneTargets(s.currentRoute, s.viewMode);
    const step = Math.min(dt, 1 / 20);

    const handles: Record<SceneId, SceneHandle | null> = {
      threshold: thresholdRef.current,
      constellation: constellationRef.current,
      blueprint: blueprintRef.current,
    };
    for (const id of SCENE_IDS) {
      const handle = handles[id];
      if (!handle) continue;
      const f = reducedMotion ? targets[id] : damp(fades.current[id], targets[id], 4, step);
      fades.current[id] = f;
      const group = handle.group.current;
      if (group) group.visible = f > 0.002;
      for (const m of handle.materials.current) m.uniforms.uFade.value = f;
    }

    // Free camera: cursor parallax (off for reduced motion / compact) + dive + zoom.
    const c = s.cursorPosition;
    const still = reducedMotion || compact;
    parallax.current.x = damp(parallax.current.x, still ? 0 : c.nx * 0.35, 3, step);
    parallax.current.y = damp(parallax.current.y, still ? 0 : c.ny * 0.2, 3, step);
    const t = dive.current.t;
    // The dive flies into the monolith wherever this sheet has placed it.
    const { x: mx, y: my } = monolithAnchor;
    let px = lerp(parallax.current.x, mx, t);
    let py = lerp(parallax.current.y, my, t);
    let pz = lerp(CAM_Z, DIVE_Z, t);
    lookAt.current.set(lerp(0, mx, t), lerp(0, my, t), lerp(0, -10, t));
    const zt = zoom.current.t;
    if (zt > 0) {
      const g = zoom.current.target;
      px = lerp(px, g.x, zt);
      py = lerp(py, g.y, zt);
      pz = lerp(pz, g.z + ZOOM_DIST, zt);
      lookAt.current.lerp(g, zt);
    }

    // Runway camera (§4.3): exact CSS perspective match, no parallax.
    const runway = isRunwayRoute(s.currentRoute) && s.viewMode !== 'constellation' && !s.zoomPillar;
    rw.current = reducedMotion ? (runway ? 1 : 0) : damp(rw.current, runway ? 1 : 0, 6, step);
    if (Math.abs(rw.current - (runway ? 1 : 0)) < 0.002) rw.current = runway ? 1 : 0;
    const r = rw.current;

    const cam = state.camera as THREE.PerspectiveCamera;
    cam.position.set(lerp(px, 0, r), lerp(py, 0, r), lerp(pz, CSS_CAM_Z, r));
    lookAt.current.multiplyScalar(1 - r);
    cam.lookAt(lookAt.current);
    const fov = lerp(FREE_FOV, cssFov(state.size.height), r);
    if (Math.abs(cam.fov - fov) > 1e-6) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
  });

  const props = { reducedMotion, compact };
  return (
    <>
      <ThresholdScene ref={thresholdRef} {...props} />
      <ConstellationScene ref={constellationRef} {...props} />
      <BlueprintGridScene ref={blueprintRef} {...props} />
    </>
  );
}
