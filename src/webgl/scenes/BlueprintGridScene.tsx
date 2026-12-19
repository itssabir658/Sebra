'use client';
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useSceneMaterials } from '@/webgl/scenes/useSceneFade';
import type { SceneHandle, SceneProps } from '@/webgl/scenes/types';
import { setPositions } from '@/webgl/utils/geometry';
import { K } from '@/webgl/utils/cameraMatchCss';
import { flankSchematics } from '@/webgl/objects/WireframeSchematic';
import { NodeCluster } from '@/webgl/objects/NodeCluster';
import { palette } from '@/webgl/utils/palette';
import { sebraStore } from '@/store/sebra';
import { pillars } from '@/content/pillars';
import { DEPTH_STEP, RUNWAY_GUTTER, runwayPose } from '@/lib/runway';
import { lerp } from '@/lib/math';
import { DEBUG } from '@/lib/debug';
import type { HairlineMaterialImpl } from '@/webgl/materials/HairlineMaterial';
import '@/webgl/materials/HairlineMaterial';
import '@/webgl/materials/FillMaterial';

const TONES = [palette.carbon, palette['carbon-2'], palette['carbon-3'], palette['carbon-4'], palette['carbon-5']];
const GRID_X = 1600; // half-width of the grid floor, px
const MINOR = 50;
const MAJOR = 250;
const OPENER_CLUSTER = { dx: 70, dv: 80, radius: 56, lift: 46 }; // px, relative to opener top-left

const RAIL_SEGMENT = 500; // px

/**
 * A line along the runway, from y0 down to y1, as short segments. One segment the
 * length of the page runs from far in front of the camera to far behind it, and some
 * rasterizers drop such a line whole instead of clipping it; short segments are either
 * kept, clipped over a small span or discarded, so the rails always draw.
 */
function rail(out: number[], x: number, y0: number, y1: number) {
  for (let y = y0; y > y1; y -= RAIL_SEGMENT) out.push(x, y, 0, x, Math.max(y - RAIL_SEGMENT, y1), 0);
}

/** Build every layout-dependent line set, in CSS px (x from column center, y = -v). */
function buildLayout(height: number, colWidth: number, openers: { v: number }[]) {
  const top = 1200;
  const bottom = -(height + 1200);
  const minor: number[] = [];
  const major: number[] = [];
  for (let x = -GRID_X; x <= GRID_X; x += MINOR) rail(x % MAJOR === 0 ? major : minor, x, top, bottom);
  for (let y = 0; y >= bottom; y -= MINOR) (y % MAJOR === 0 ? major : minor).push(-GRID_X, y, 0, GRID_X, y, 0);
  for (let y = MINOR; y <= top; y += MINOR) (y % MAJOR === 0 ? major : minor).push(-GRID_X, y, 0, GRID_X, y, 0);

  // Edge rails, meter ticks and registration marks along both runway edges.
  const edge = colWidth / 2 + RUNWAY_GUTTER;
  const ticks: number[] = [];
  for (const side of [-1, 1]) {
    const x = side * edge;
    rail(ticks, x, 0, -height);
    for (let v = 0; v <= height; v += 100) {
      const len = v % 500 === 0 ? 16 : 8;
      ticks.push(x, -v, 0, x + side * len, -v, 0);
    }
    for (let v = 0; v <= height; v += DEPTH_STEP) {
      ticks.push(x - 12, -v, 0, x + 12, -v, 0, x, -v - 12, 0, x, -v + 12, 0);
    }
  }

  // Tonal fills: one quad per pillar section (obsidian tonal shift).
  const fill: number[] = [];
  const colors: number[] = [];
  const c = new THREE.Color();
  const half = colWidth / 2 + 24;
  openers.forEach((o, i) => {
    const v0 = o.v;
    const v1 = i + 1 < openers.length ? openers[i + 1].v : height;
    fill.push(-half, -v0, 0, half, -v0, 0, half, -v1, 0, -half, -v0, 0, half, -v1, 0, -half, -v1, 0);
    c.set(TONES[i % TONES.length]);
    for (let k = 0; k < 6; k++) colors.push(c.r, c.g, c.b);
  });

  return { minor, major, ticks, fill, colors, flanks: flankSchematics(height, colWidth / 2 + 520) };
}

/**
 * Blueprint runway floor (§4.3 states 2–3). Mirrors the DOM column's CSS transform
 * exactly: outer group = translate(originY, z) · rotateX · scale, inner group =
 * translate(-scroll) in px scaled by K. Camera FOV/position come from cameraMatchCss.
 */
export const BlueprintGridScene = forwardRef<SceneHandle, SceneProps>(function BlueprintGridScene(_, ref) {
  const group = useRef<THREE.Group>(null);
  const outer = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  const flank = useRef<THREE.Group>(null);
  const openerRefs = useRef<(THREE.Group | null)[]>([]);
  const lineMats = useRef<Record<string, HairlineMaterialImpl | null>>({});
  const { mats, register } = useSceneMaterials();
  useImperativeHandle(ref, () => ({ group, materials: mats }), [mats]);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);

  // Geometries live for the whole session; layout changes only rewrite positions.
  const geo = useMemo(() => {
    const seed = (pts: number[]) => {
      const g = new THREE.BufferGeometry();
      setPositions(g, pts);
      return g;
    };
    const quad = [-1, 0, 0, 1, 0, 0, 1, -1, 0];
    const fill = seed(quad);
    fill.setAttribute('color', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3));
    return { minor: seed(quad), major: seed(quad), ticks: seed(quad), flanks: seed(quad), fill };
  }, []);
  const version = useRef(-1);

  // Debug: project a runway point (dx from column center, v from column top) to screen px.
  useEffect(() => {
    if (!DEBUG) return;
    const v3 = new THREE.Vector3();
    function projectRunwayPoint(dx: number, v: number) {
      const g = inner.current;
      if (!g) return null;
      g.updateWorldMatrix(true, false);
      v3.set(dx, -v, 0).applyMatrix4(g.matrixWorld).project(camera);
      return { x: ((v3.x + 1) / 2) * size.width, y: ((1 - v3.y) / 2) * size.height };
    }
    (window as unknown as { __SEBRA_PROJECT__?: unknown }).__SEBRA_PROJECT__ = projectRunwayPoint;
  }, [camera, size]);

  useFrame(() => {
    const s = sebraStore.getState();
    const rw = s.runway;

    if (rw.version !== version.current && rw.height > 0) {
      version.current = rw.version;
      const l = buildLayout(rw.height, rw.colWidth, rw.openers);
      setPositions(geo.minor, l.minor);
      setPositions(geo.major, l.major);
      setPositions(geo.ticks, l.ticks);
      setPositions(geo.flanks, l.flanks);
      setPositions(geo.fill, l.fill);
      geo.fill.setAttribute('color', new THREE.Float32BufferAttribute(l.colors, 3));
      rw.openers.forEach((o, i) => {
        const g = openerRefs.current[i];
        if (g) g.position.set(-rw.colWidth / 2 + OPENER_CLUSTER.dx, -(o.v + OPENER_CLUSTER.dv), OPENER_CLUSTER.lift);
      });
    }

    // Same pose + scroll as the DOM column (lib/runway.ts).
    const vh = size.height;
    const p = runwayPose(rw.t, vh);
    const scroll = s.currentRoute.startsWith('/systems') ? window.scrollY : 0;
    if (outer.current) {
      outer.current.position.set(0, (vh / 2 - p.originY) * K, p.z * K);
      outer.current.rotation.x = -THREE.MathUtils.degToRad(p.angle);
      outer.current.scale.setScalar(p.scale);
    }
    if (inner.current) inner.current.position.y = scroll * K;
    if (flank.current) flank.current.position.y = scroll * 0.6 * K; // slower parallax

    // Faint static grid in editorial, full CAD floor in blueprint.
    const t = rw.t;
    const m = lineMats.current;
    if (m.minor) m.minor.uniforms.uOpacity.value = lerp(0.03, 0.06, t);
    if (m.major) m.major.uniforms.uOpacity.value = lerp(0.05, 0.12, t);
    if (m.ticks) m.ticks.uniforms.uOpacity.value = lerp(0.04, 0.16, t);
    if (m.flanks) m.flanks.uniforms.uOpacity.value = 0.07 * t;
    openerRefs.current.forEach((g, i) => {
      if (g) g.rotation.z = (performance.now() / 1000) * 0.15 + i;
    });
  });

  const mat = (key: string, base: number) => (
    <hairlineMaterial
      ref={(x: HairlineMaterialImpl | null) => {
        lineMats.current[key] = x;
        register(x);
      }}
      uOpacity={base}
      uFogNear={16}
      uFogFar={70}
    />
  );

  return (
    <group ref={group} userData={{ sceneId: 'blueprint' }}>
      <group ref={outer}>
        <group ref={inner} scale={K}>
          <mesh geometry={geo.fill} renderOrder={0}>
            <fillMaterial ref={register} />
          </mesh>
          <lineSegments geometry={geo.minor} renderOrder={1}>
            {mat('minor', 0.06)}
          </lineSegments>
          <lineSegments geometry={geo.major} renderOrder={1}>
            {mat('major', 0.12)}
          </lineSegments>
          <lineSegments geometry={geo.ticks} renderOrder={2}>
            {mat('ticks', 0.16)}
          </lineSegments>
          {pillars.map((p, i) => (
            <group
              key={p.id}
              ref={(g) => {
                openerRefs.current[i] = g;
              }}
              scale={OPENER_CLUSTER.radius}
            >
              <NodeCluster count={p.capabilities.length} seed={i * 97 + 13} register={register} mark={0.07} />
            </group>
          ))}
        </group>
        <group ref={flank} scale={K}>
          <lineSegments geometry={geo.flanks} renderOrder={1}>
            {mat('flanks', 0.09)}
          </lineSegments>
        </group>
      </group>
    </group>
  );
});
