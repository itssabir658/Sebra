# CLAUDE.md — SEBRA Architectural Spec

> Authoritative build contract for the SEBRA agency site. Every phase, component and shader must conform to this file. If an implementation needs to deviate, update this file first, in the same change.

**Stack:** Next.js (App Router) · TypeScript (strict) · Tailwind CSS · three · @react-three/fiber · @react-three/drei · gsap (+ ScrollTrigger) · lenis · zustand · Web Audio API.
**Status:** APPROVED 2026-11-19. Project root: `C:\dev\sebra` (outside OneDrive). Git `origin` = `https://github.com/itssabir658/Sebra`. **Never push without the owner's review.** Exact versions are pinned in §0.1.

---

## 0. Repository Conventions

### 0.1 Version floors (pin exact versions in package.json at scaffold; update this table)
Scaffold: `create-next-app@latest` with TypeScript, App Router, Tailwind, ESLint, `src/` dir, `@/*` alias. Project must live **outside OneDrive** (or with `node_modules`/`.next` excluded from sync).
| Package | Floor | Note |
|---|---|---|
| next | 15.x+ (App Router only) | No `pages/` directory. |
| react / react-dom | 19.x | Required by R3F 9. |
| @react-three/fiber | 9.x | React 19 line. Never mix with R3F 8. |
| @react-three/drei | 10.x | Pairs with R3F 9. |
| three | match drei peer range | Add `@types/three` at the same minor. |
| tailwindcss | 4.x | CSS-first `@theme` tokens in `globals.css`; no JS config unless the audit finds v3. |
| gsap | 3.13+ | All plugins free; register once in `src/lib/gsap.ts`. |
| lenis | 1.x (`lenis` package) | Not the deprecated `@studio-freight/lenis`. |
| zustand | 5.x | `createStore` + `subscribeWithSelector`. |

**Pinned at Phase 1 scaffold (2026-12-09):** next 16.5.1 · react / react-dom 19.3.1 · @react-three/fiber 9.8.2 · @react-three/drei 10.7.9 · three 0.187.0 (+ @types/three 0.187.0) · tailwindcss 4.3.3 (+ @tailwindcss/turbopack) · gsap 3.15.1 · lenis 1.3.30 · zustand 5.1.0 · typescript 5.9.3 · eslint 10.16.0.
Next 16 scaffold defaults kept: `cacheComponents` + `partialPrefetching` on, Turbopack. Consequence: client components that call `usePathname()` in the layout (`RouteSync`) render inside `<Suspense>`.

### 0.2 Folder structure
```
src/
  app/                      # Routes only. Server components by default; thin.
    layout.tsx              # Mounts <Stage/> (canvas) + <Hud/> once. Never remounts.
    page.tsx                # / Threshold
    systems/page.tsx        # /systems 3-state runway
    work/page.tsx           # /work index (same runway engine)
    work/[slug]/page.tsx    # dossier
    api/intake/route.ts     # Diagnostic Intake dispatch (Resend + optional webhook, dry-run fallback)
    globals.css             # Tailwind import + @theme tokens
  components/
    hud/                    # Fixed DOM overlay: Cursor, SoundToggle, IndexRail, ModeToggle, Preloader, Coordinates
    ui/                     # Primitives: SebraWordmark, Bracket, MonoLabel, HairlineButton, Rule, Index
    sections/               # Route-level DOM blocks (hero copy, editorial cards, intake terminal)
    runway/                 # CSS-3D runway: Runway, PillarSection, Card, LeaderLines (SVG)
  webgl/
    Stage.tsx               # The single <Canvas/>; client-only (dynamic, ssr:false)
    SceneDirector.tsx       # Picks/crossfades scenes from store.currentRoute + viewMode
    scenes/                 # ThresholdScene, ConstellationScene, BlueprintGridScene
    objects/                # Monolith, NodeGraph, WireframeSchematic, DimensionTicks
    materials/              # shaderMaterial() wrappers, one per file
    shaders/                # *.glsl.ts — GLSL as tagged template strings (/* glsl */)
    utils/                  # cssToWorld, cameraMatchCss, prewarm
  store/
    sebra.ts                # The one Zustand store (see §2.2)
  lib/
    audio.ts                # Web Audio engine (see §3.3)
    scroll.ts               # Lenis ⇄ ScrollTrigger bridge
    gsap.ts                 # Plugin registration + ease presets
    math.ts                 # damp, clamp, map, lerp
    intake.ts               # Intake schema + dispatch helpers (server-only)
  hooks/                    # useIsTouch, useReducedMotion, useMagnetic, useTransient
  content/                  # Typed data: pillars.ts, work.ts, intake.ts
  types/
public/
  fonts/ (only if self-hosting licensed faces) · og/ · favicon
```
Rules:
- **Shaders live in `.glsl.ts` files** exporting strings. No raw-loader / Turbopack rule needed, works in dev and build identically.
- `app/` files contain routing + metadata only. Logic goes in `components/`, `webgl/`, `lib/`.
- `webgl/` never imports from `components/`. `components/` never imports three. The **store is the only bridge**.
- Content is data (`content/*.ts`), never hard-coded inside components.
- Path alias `@/*` → `src/*`.

---

## 1. Brand Thesis & Visual Tokens (Igloo Inc. DNA)

### 1.1 Thesis
SEBRA engineers **operational compression**: the removal of time waste, capital burn and manual friction, in any domain. Every screen should feel like an instrument that measures and removes friction. Precise, quiet, inevitable. Nothing decorative that doesn't carry information.

### 1.2 Color tokens
Defined once in `globals.css` under `@theme`, consumed as Tailwind utilities (`bg-obsidian`, `text-ink`, `border-hairline`). Shaders read the same values from `src/webgl/utils/palette.ts`, which mirrors the CSS tokens (single source → generated mirror; never retype a hex in a shader).

| Token | Value | Use |
|---|---|---|
| `--color-obsidian` | `#060608` | Canvas clear color, page background. |
| `--color-carbon` | `#0D0E12` | Surfaces, cards, runway planes. |
| `--color-carbon-2..5` | `#0F1015`, `#111217`, `#0E1014`, `#121318` | Per-pillar obsidian tonal shifts on the runway (max ΔL ≈ 2%). |
| `--color-hairline` | `rgba(255,255,255,0.06)` | Default borders, grid minor lines. |
| `--color-hairline-strong` | `rgba(255,255,255,0.12)` | Hover borders, grid major lines, leader lines. |
| `--color-ink` | `#EAE8E3` | Primary text, wordmark, active wireframe. |
| `--color-slate` | `#686C75` | Telemetry, mono labels, inactive rail items. |
| `--color-signal` | `#C4D4E0` (cold surgical silver) | **Active states only**: active pips, focused brackets, live cursor dot. Never fills, never gradients, never body text, never more than one element-group lit at once. |

### 1.3 Visual rules (non-negotiable)
- Monolithic obsidian glass + CAD hairline wireframes. Geometry reads as engineered, not illustrated.
- **Banned:** neon gradients, glow bloom on text, colored section backgrounds (the Shopify reference's blue/green/magenta planes become obsidian tonal shifts), glassmorphism blur cards, drop shadows, emoji, spring/bounce/elastic easing, overshoot.
- Generous negative space: content max ~60% of viewport width on desktop; sections breathe ≥ 24vh.
- All borders 1px hairlines. Radius: `0` everywhere (allow `2px` on buttons only if needed for AA rendering).
- Grain: optional 2–3% static film grain in the canvas post pass, never animated noise on DOM.

### 1.4 Typography
- **Display/body:** **Geist Sans** via `next/font/google` (CSS var `--font-sans`). Display tracking `-0.03em`, line-height `0.95`; body tracking `-0.01em`, line-height `1.45`.
- **Mono:** **IBM Plex Mono** (400/500) via `next/font/google` (CSS var `--font-mono`). Uppercase, tracking `+0.04em`, sizes 10–12px. Used for indices `01 //`, coordinates `X 0412 · Y 0188`, units `4500 mm`, status `[ SOUND: ON ]`, boot `SEBRA // 00—100%`.
- **Wordmark:** geometric uppercase SEBRA. Rendered only through `src/components/ui/SebraWordmark.tsx`: a placeholder geometric SVG (hand-built paths, wide uppercase proportions matching the supplied logo, `fill="currentColor"`, `viewBox`-scaled, `aria-label="SEBRA"`). The master SVG later replaces the paths inside this one component; nothing else references the logo. Never re-typeset in a font.
- Scale (fluid `clamp()`): `mono-xs 10` · `mono-sm 12` · `body 15–17` · `lead 20–24` · `h3 28–36` · `h2 44–64` · `display 72–160`.
- Bracket notation for controls: `[ BLUEPRINT MODE ]`, `[ BACK ]`, `[ DISPATCH ]`.

---

## 2. Persistent WebGL Backbone & State Bridge (Active Theory DNA)

### 2.1 Layer architecture
```
<html> <body class="bg-obsidian">
  <Stage/>   position:fixed; inset:0; z-index:0;  pointer-events:none (canvas receives via eventSource)
  <Hud/>     position:fixed; inset:0; z-index:10; pointer-events:none; children opt in with pointer-events:auto
  <main>     z-index:5; normal flow; Lenis-scrolled DOM content
```
- `<Stage/>` is mounted in `app/layout.tsx` and **never unmounts** across route changes. It is client-only (`dynamic(() => import('@/webgl/Stage'), { ssr:false })`).
- Canvas: `dpr={[1, 1.5]}`, `gl={{ antialias:false, powerPreference:'high-performance', alpha:false }}`, `frameloop="always"` on desktop. **Phase 1 decision:** `flat` on (no tone mapping) and `linear` off (sRGB output), so token hex values, including the obsidian clear color, render exactly as the CSS. Clear color = obsidian.
- R3F `eventSource={document.body}` + `eventPrefix="client"` so DOM overlays don't block 3D raycasting; 3D hit-targets are explicitly opted in.
- Route → scene: a `RouteSync` client component writes `currentRoute` from `usePathname()`. `SceneDirector` (inside the canvas) reads it and crossfades scenes with a uniform-driven dissolve (no remounting of heavy materials; scenes stay mounted but `visible=false` once warmed).
- Page transitions: DOM fades out (`expo.out`, 0.6s) while the camera dollies; DOM fades in when the store reports `sceneReady`.

### 2.2 Zustand store contract (`src/store/sebra.ts`)
```ts
type ViewMode = 'constellation' | 'editorial' | 'blueprint';

interface SebraState {
  // Discrete (React may subscribe with selectors)
  currentRoute: string;
  activePillar: PillarId | null;     // '01'..'05'
  viewMode: ViewMode;
  focusedCardId: string | null;
  audioEnabled: boolean;
  bootProgress: number;              // 0..100, preloader only
  sceneReady: boolean;
  bootComplete: boolean;             // preloader finished (Phase 2): triggers wordmark reveal
  diving: boolean;                   // threshold → systems camera dive in progress (Phase 2)
  zoomPillar: PillarId | null;       // constellation → pillar camera zoom in progress (Phase 3)
  // Transient (written every frame; NEVER selected in React components)
  scrollProgress: number;            // 0..1 for the current route
  scrollVelocity: number;            // Lenis velocity, damped
  cursorPosition: { x: number; y: number; nx: number; ny: number }; // px + NDC, mutated in place
  runway: { t; height; colWidth; openers; version }; // tilt (tweened by runway/) + measured layout (Phase 3)
  // Actions
  setViewMode(m: ViewMode): void;
  setActivePillar(p: PillarId | null): void;
  focusCard(id: string | null): void;
  toggleAudio(): void;
}
```
Rules:
- Built with `createStore` + `subscribeWithSelector`; exported hook `useSebra(selector)` for discrete fields only.
- **Transient fields** are read in `useFrame` via `sebraStore.getState()` or mirrored into refs via `subscribe`. A lint rule / review check: no `useSebra(s => s.scroll*)` or `s.cursor*` in any component.
- `cursorPosition` is a stable object mutated in place (no allocation per frame).
- Writes come from exactly one producer each: Lenis → scroll fields; pointer listener → cursor; UI actions → discrete fields.
- Discrete transitions (viewMode, focus) trigger GSAP timelines in **one** place each (`runway/` for DOM, `SceneDirector` for WebGL), both subscribed to the same store change so they start on the same frame.

### 2.3 Performance & asset budget
- Target 60fps on a 2020 MacBook Air / mid Android in fallback mode. Budget per frame: < 6ms GPU, < 4ms JS.
- Geometry is **procedural** (instanced lines, `BufferGeometry` built in code, SDF in fragment shaders). No GLTF over 200KB; no textures over 1024² (prefer none).
- Draw calls < 80. Use `InstancedMesh` / `LineSegments` for nodes, ticks and grids.
- No post-processing stack by default; a single custom pass (grain + vignette) only if it costs < 0.5ms.
- **Boot sequence** `SEBRA // 00—100%`: preloader drives `bootProgress` from real work: font load → scene module import → `gl.compile(scene, camera)` for every scene (shader pre-warm) → first frame rendered. Minimum 1.2s, maximum ~3s, no fake looping.
- `prefers-reduced-motion`: disable camera drift, tilt choreography becomes instant cuts, drone stays off.
- **Touch / mobile** (`pointer: coarse` or width < 768): clean 2D editorial layout over a **lightweight static / gentle-parallax WebGL scene** (`dpr={1}`, minimal draw calls, no per-frame raycasting). Custom cursor disabled. Blueprint Mode (3D tilt) disabled and its toggle hidden.
- Pause rendering when `document.hidden`; drop to `frameloop="demand"` when no animation is active on editorial pages.

---

## 3. Motion, Cursor & Web Audio Synthesis

### 3.1 Scroll & easing
- One Lenis instance created in `src/lib/scroll.ts`, driven by `gsap.ticker` (`lenis.raf(time*1000)`, `gsap.ticker.lagSmoothing(0)`), and `lenis.on('scroll', ScrollTrigger.update)`.
- Lenis writes `scrollProgress` / `scrollVelocity` to the store on every scroll event.
- **Allowed eases:** `power4.out`, `expo.out` (and their `.inOut` for camera-only moves). **Banned:** `back`, `elastic`, `bounce`, any spring physics.
- Standard durations: micro 0.18s · UI 0.45s · section 0.9s · camera/tilt 1.4s.
- Lenis is stopped (`lenis.stop()`) while a card is snapped into inspection and during route transitions.

### 3.2 Crosshair cursor reticle
- DOM-based (in `<Hud/>`) for crispness; native cursor hidden on fine pointers only.
- Crosshair: 1px ink lines with a center gap, plus a 3px signal dot. Position damped (`lerp 0.25` per frame) via transient store; no React re-render.
- Live telemetry next to the reticle in mono: `X 0412 · Y 0188` (zero-padded px).
- **Magnetic corner-lock:** on elements with `data-magnetic`, four L-shaped brackets animate from the cursor to the element's bounding box corners (`expo.out`, 0.35s), and the crosshair is pulled up to 6px toward center. On leave, brackets collapse back.
- `data-cursor="text|drag|inspect"` swaps the label (`[ READ ]`, `[ DRAG ]`, `[ INSPECT ]`).

### 3.3 Web Audio engine (`src/lib/audio.ts`)
Zero audio files. A singleton with a lazily created `AudioContext`, a master `GainNode` (−12 dB) and a `DynamicsCompressorNode`.

| Sound | API | Recipe |
|---|---|---|
| `tick()` hover detent | noise buffer → highpass 4–6 kHz → gain env | ~8 ms, 0.5 ms attack, exp decay. Throttled to ≥ 40 ms apart. |
| `click()` actuation | sine ~90 Hz body (18 ms) + bandpassed noise transient 2–3 kHz (4 ms) | Layered, both start same `currentTime`. |
| `lock()` mode switch / card snap | two transients 28 ms apart (latch) + short 60 Hz thunk | Fired by store transitions, not by components. |
| `drone` ambient | 2 detuned oscillators (~55 Hz + 55.4 Hz, saw/triangle) → lowpass | Cutoff 180→520 Hz and gain −42→−30 dB mapped from `abs(scrollVelocity)`, smoothed with `setTargetAtTime`. |

- **Unlock:** first `pointerdown`/`keydown` creates or resumes the context. Before that, all calls are no-ops.
- **Indicator:** `[ SOUND: ON ]` / `[ SOUND: OFF ]` top-right in the HUD, reactive to `audioEnabled`; signal pip lit when ON. Preference persisted in `localStorage` (try/catch).
- Default after unlock: ON (per brief); drone fades in over 2s. OFF mutes master with a 120 ms ramp (no clicks).
- Respect `prefers-reduced-motion` → drone off by default, UI sounds still allowed.

---

## 4. Site Map & the 3-State `/systems` Blueprint Runway

### 4.1 Routes
| Route | Purpose |
|---|---|
| `/` | Threshold hero. |
| `/systems` | Services: 3-state runway over the 5 pillars. |
| `/work` | Case studies: same runway engine, dossiers grouped by pillar. |
| `/work/[slug]` | Dossier (editorial layout; scene shows that project's schematic). |
| Intake | Diagnostic Intake terminal: overlay reachable from every route (`?intake=1`), not a separate page. |

### 4.2 `/` Threshold Hero
- Centerpiece: an enigmatic **obsidian monolith** (slab with refractive/fresnel edge shader + hairline wireframe ghost offset by a few mm), slowly rotating < 2°/s, reacting to cursor by parallax only.
- Masked SEBRA wordmark reveal (clip-path wipe, `expo.out`) at boot completion.
- Headline: *"We engineer the removal of friction"*. Mono sub-line with live telemetry.
- **Compression schematic:** interactive diagram where three input bars (Time / Capital / Manual Energy) compress as the user scrolls or drags; readouts update in mono.
- CTA `[ ENTER SYSTEMS ]` → camera dives into the monolith and resolves into the constellation.

### 4.3 `/systems` & `/work` — three states
Pillars (canonical data in `content/pillars.ts`):
`01 // Applied AI & Automation` · `02 // Custom Software & Web` · `03 // Commerce & Ops` · `04 // Spatial & PropTech` · `05 // Audits & Verification`

**Persistent left index rail** (all states): mono list of the five pillars, active pillar in ink with a signal pip, others slate. Clicking jumps to that pillar in the current state.

**State 1 — Constellation (`viewMode: 'constellation'`)**
- WebGL node network: 5 pillar clusters, each with 6–14 capability nodes, linked by hairline edges; pillar labels in mono anchored via drei `<Html>` (or projected DOM labels).
- Hover a cluster: edges brighten to `hairline-strong`, `tick()`. Click: camera zooms into the cluster (`expo.inOut` 1.4s), `lock()`, then transitions to editorial for that pillar.

**State 2 — Flat Editorial (`viewMode: 'editorial'`)**
- Clean reading layout: per-pillar sections, cards on carbon with hairline borders, generous whitespace. Canvas dims to a faint static grid.
- Bottom-left hardware toggle `[ BLUEPRINT MODE ]` (and `[ EXIT BLUEPRINT ]` in state 3). Persistent, `data-magnetic`, `lock()` on toggle.

**State 3 — Tilted Blueprint Runway (`viewMode: 'blueprint'`)**
Reference: Shopify Editions "Expo Mode", re-skinned in obsidian.
- The **entire editorial DOM** is one continuous column. On toggle, a GSAP timeline sets the wrapper `perspective: 1400px` and animates the column to `rotateX(~55°)` with `transform-origin: 50% 0%` and scales down to ~0.6 (1.4s, `expo.inOut`). Scroll then moves the column along the runway (translateY), Lenis-driven.
- **WebGL CAD grid sync:** the camera's FOV is derived from the CSS perspective (`fov = 2·atan((h/2)/perspective)`), and the grid plane is rotated by the same `rotateX`, with 1 world unit = 1 CSS px at z=0. Grid UV offset = runway translateY. Result: DOM cards sit exactly on the WebGL grid. Helper: `webgl/utils/cameraMatchCss.ts`.
- Grid content: minor/major hairlines, depth markers every 1500 "mm" labelled in mono (`1500 · 3000 · 4500 · 6000`), meter ticks along both runway edges, crosshair registration marks.
- **Flanking wireframe schematics:** faint (`hairline` opacity) procedural CAD drawings on both margins (machinery, building sections, globe/gyroscope) that parallax slower than the runway.
- **Per-pillar openers:** each pillar section begins with a mini node constellation (WebGL, re-using the State 1 cluster), a large pillar title, and an obsidian tonal shift (`carbon` → `carbon-N`). No bright section colors.
- **Leader lines:** curved SVG hairlines (cubic Béziers) from the left rail item to the visible pillar opener and its cards, recomputed per frame from `getBoundingClientRect` in a single rAF (via gsap.ticker), drawn in an SVG in the HUD layer.
- **Card snap inspection:** clicking a card lifts it out of the tilted plane: FLIP from its projected rect to an upright, front-and-center position (`rotateX 0`, scale 1), backdrop dims, Lenis stops, `lock()`, `focusedCardId` set. `Esc` / `[ BACK ]` reverses it.
- `[ BACK ]` bottom-left returns to editorial; the reference's "Back" affordance is preserved.

### 4.4 Diagnostic Intake CTA
A 3-step tactile hardware terminal (overlay, mono-heavy, keyboard-first):
1. **Friction vector:** `[ TIME ]` `[ CAPITAL ]` `[ MANUAL ENERGY ]` (multi-select, each `click()`).
2. **Domain:** selectable list mapped to the 5 pillars + free text.
3. **Dispatch:** name, email, one-line context → `[ DISPATCH ]` with a `lock()` and a staged transmission readout.

**`POST /api/intake`** (`app/api/intake/route.ts`, Node runtime):
- Validate the payload server-side (friction vectors, domain, name, email, context; length caps; honeypot field).
- If `RESEND_API_KEY` and `INTAKE_TO_EMAIL` are set: send via Resend from a `sebra.in` sender (`INTAKE_FROM_EMAIL`, default `intake@sebra.in`) to `INTAKE_TO_EMAIL`, `reply_to` = submitter.
- If `INTAKE_WEBHOOK_URL` is set: also POST the JSON payload there (n8n hook). Failure of the webhook never fails the request.
- If keys are missing: **dry-run** — log the payload with a `[intake:dry-run]` prefix and return `{ ok: true, mode: 'dry-run' }`. No phase may block on keys.
- Env vars documented in `.env.example`; real values only in `.env.local` (gitignored).

---

## 5. Phased Build Plan & Checkpoints

Each phase ends with a checkpoint: `npm run build` passes, `tsc --noEmit` clean, lint clean, Lighthouse perf ≥ 85 desktop, and a recorded 60fps trace on the target device. No phase starts until the previous checkpoint is signed off.

**Phase 1 — Instrument Core**
Tokens in `@theme`, fonts, `layout.tsx` with persistent `<Stage/>` + `<Hud/>`, `RouteSync`, store, Lenis ⇄ GSAP bridge, cursor reticle + magnetic brackets, `audio.ts` + sound toggle, empty scenes with pre-warm.
✔ Checkpoint: navigating `/` ↔ `/systems` never remounts the canvas (verified by a mount counter); cursor and scroll fields update with zero React re-renders (React Profiler); sounds play after first click.
Automated: build with `NEXT_PUBLIC_SEBRA_DEBUG=1`, `npm start -- -p 3100`, then `npm run checkpoint` (Playwright; reads `window.__SEBRA__` commit/mount counters; `CHROME_PATH` for a local Chrome/Edge). `npm run check:palette` verifies `palette.ts` against the `@theme` tokens.

**Phase 2 — Threshold Hero & Preloader**
Boot sequence `SEBRA // 00—100%` tied to real pre-warm, monolith + wireframe ghost, masked wordmark reveal, headline, compression schematic, entry transition.
✔ Checkpoint: no shader compile hitch after boot; hero holds 60fps; reduced-motion path works.
Implementation notes: boot progress = fonts (20%) + stage mount / `gl.compile` / first frame (80%); a 3.2s failsafe dismisses the preloader if WebGL never reports ready. Custom shaders end with `#include <colorspace_fragment>` so uniform colors match the CSS tokens. The dive: `EnterSystems` sets `diving`; `SceneDirector` owns the camera timeline, `PageFrame` owns the DOM fade + Lenis stop/start, `RouteSync` clears `diving` when the destination mounts. `npm run checkpoint` also asserts the compiled-program count does not grow after boot.

**Phase 3 — `/systems` Runway**
Constellation scene, left rail, editorial layout, `[ BLUEPRINT MODE ]` tilt timeline, CSS ⇄ WebGL grid sync, depth markers + ticks, flanking schematics, per-pillar openers, leader lines, card snap inspection.
✔ Checkpoint: DOM cards and WebGL grid stay aligned within 1px across viewport sizes and during scroll; toggle in both directions mid-scroll without drift.
Implementation notes: the runway column is `position:fixed` inside a `perspective:1400px` stage and is moved by `translateY(-scrollY)` in every state, with a spacer giving Lenis a normal document height. `src/lib/runway.ts` is the single pose function (tilt `t` → angle / scale / pivot / z) used by both the DOM column and `BlueprintGridScene`, which rebuilds the same transform as `T·Rx·S` + `T(scroll)` in px × `K`. The canvas runs `frameloop="never"` and is advanced from `gsap.ticker` after Lenis, so both layers read the same `scrollY` in the same frame. The tonal shift per pillar is drawn on the WebGL floor (sections stay transparent so the grid shows through). Constellation labels use drei `<Html portal>` into `[data-stage-root]` (R3F's `eventSource` is `<body>`, which React would reconcile). Hairline fog uses per-fragment depth (`1/gl_FragCoord.w`). `npm run checkpoint` projects `data-reg` anchors through the WebGL camera (`window.__SEBRA_PROJECT__`) and asserts ≤1px error at rest, mid-scroll, after resize and after round-trip toggles.

**Phase 4 — `/work`, Intake, Mobile, Perf**
Dossiers on the runway engine, `/work/[slug]`, Diagnostic Intake terminal + dispatch, touch fallbacks, 60fps performance pass, metadata/OG, accessibility pass (focus states, keyboard nav for rail/toggle/cards, `aria-live` for telemetry off).
✔ Checkpoint: mobile Lighthouse perf ≥ 80, no layout shift, intake dispatch verified end to end.

---

## 6. Working Rules for Claude
- Read this file before every phase. Do not introduce libraries outside the stack without updating §0.
- No component code before the phase it belongs to.
- Every new color, ease or duration must come from the tokens/presets here.
- Keep shaders small and commented; one material per file.
- When unsure whether a visual element is "on brand", default to removing it.
