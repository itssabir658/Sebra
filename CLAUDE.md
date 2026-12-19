# CLAUDE.md — SEBRA Architectural Spec

> Authoritative build contract for the SEBRA site. Every page, component and shader must conform to this file. If an implementation needs to deviate, update this file first, in the same change.

**Stack:** Next.js (App Router) · TypeScript (strict) · Tailwind CSS · three · @react-three/fiber · @react-three/drei · gsap (+ ScrollTrigger) · lenis · zustand · Web Audio API.
**Status:** Rev 2, 2026-12-19. Rev 1 (approved 2026-11-19) specified a single-thesis agency site; phases 1 to 3 were built to it. Rev 2 follows the owner's brief of 2026-12-19: Sebra is positioned as an AI consultancy and engineering practice, and the site is redesigned as an editorial "drawing set" that keeps the WebGL stage, cursor, sound and runway from rev 1. Rev 2 is proposed with the redesign pull request; the owner's merge is the approval.
Git `origin` = `https://github.com/itssabir658/Sebra`. **Never push to `main`. Work goes through pull requests the owner reviews.** Exact versions are pinned in §0.1.

---

## 0. Repository Conventions

### 0.1 Version floors (exact versions are pinned in package.json; update this table when they move)
| Package | Floor | Note |
|---|---|---|
| next | 15.x+ (App Router only) | No `pages/` directory. |
| react / react-dom | 19.x | Required by R3F 9. |
| @react-three/fiber | 9.x | React 19 line. Never mix with R3F 8. |
| @react-three/drei | 10.x | Pairs with R3F 9. |
| three | match drei peer range | `@types/three` at the same minor. |
| tailwindcss | 4.x | CSS-first `@theme` tokens in `globals.css`; no JS config. |
| gsap | 3.13+ | All plugins free; registered once in `src/lib/gsap.ts`. |
| lenis | 1.x (`lenis` package) | Not the deprecated `@studio-freight/lenis`. |
| zustand | 5.x | `createStore` + `subscribeWithSelector`. |

**Pinned (2026-12-09, unchanged in rev 2):** next 16.5.1 · react / react-dom 19.3.1 · @react-three/fiber 9.8.2 · @react-three/drei 10.7.9 · three 0.187.0 (+ @types/three 0.187.0) · tailwindcss 4.3.3 (+ @tailwindcss/turbopack) · gsap 3.15.1 · lenis 1.3.30 · zustand 5.1.0 · typescript 5.9.3 · eslint 10.16.0.
Next 16 defaults kept: `cacheComponents` + `partialPrefetching` on, Turbopack. Consequences:
- No route segment config exports (`runtime`, `dynamic`, …).
- Client components that read the URL (`RouteSync`) render inside `<Suspense>`.
- A route you navigate away from stays in the DOM, hidden by React `<Activity>`. So ids are unique across the whole site, and components query their own root, never `document`.
- Read the guide in `node_modules/next/dist/docs/` before using a Next API (see AGENTS.md).

Rev 2 added no dependencies. Fonts come from `next/font/google` and are self-hosted at build time.

### 0.2 Folder structure
```
src/
  app/                      # Routes only. Server components by default; thin.
    layout.tsx              # Fonts, metadata, boot script. Mounts <StageMount/> + <Hud/> once.
    page.tsx                # /               01 Threshold (home)
    ai-consultancy/page.tsx # /ai-consultancy 02
    ai-engineering/page.tsx # /ai-engineering 03
    systems/page.tsx        # /systems        04 three-state runway
    about/page.tsx          # /about          05
    contact/page.tsx        # /contact        06 Diagnostic Intake
    not-found.tsx           # 404 sheet
    api/intake/route.ts     # Intake dispatch (Resend + optional webhook, dry-run fallback)
    sitemap.ts · robots.ts · icon.svg
    globals.css             # Tailwind import + @theme tokens + the few global rules
  components/
    layout/                 # Page anatomy: Page, PageHero, Chapter, ChapterBar, StageWindow,
                            # ClosingCta, Pager, SiteFooter, RevealScope, HeroReveal
    sections/               # Chapter bodies: Comparison, Ledger, Steps, Questions, Triad, Prose,
                            # PositionStatement, Disciplines, SystemsTeaser, CompressionSchematic, EnterSystems
    figures/                # Interactive diagrams: PipelineFigure, OpportunityMap, ArchitectureFigure, TraceFigure
    intake/                 # IntakeTerminal (the contact form)
    hud/                    # Fixed overlay: SiteHeader, SiteMenu, Cursor, SoundToggle, Preloader,
                            # IndexRail + ModeToggle (systems only), DebugReadout
    runway/                 # /systems: Runway, PillarSection, Card, CardInspector, LeaderLines, RunwayEnd
    ui/                     # Primitives: SebraWordmark, Button, HairlineButton, Bracket, Lines,
                            # Figure, AnchorLink, Telemetry, MonoLabel
    PageFrame.tsx · RouteSync.tsx · Instruments.tsx
  webgl/
    StageMount.tsx          # Client-only mount (dynamic, ssr:false) of Stage
    Stage.tsx               # The single <Canvas/>
    SceneDirector.tsx       # Crossfades scenes from store.currentRoute + viewMode; owns camera moves
    scenes/                 # ThresholdScene (monolith), ConstellationScene, BlueprintGridScene
    objects/ · materials/ · shaders/ (*.glsl.ts) · utils/ (palette, monolithPose, cameraMatchCss, …)
  store/sebra.ts            # The one Zustand store (§2.2)
  lib/                      # audio, scroll (Lenis ⇄ gsap), gsap (eases, durations), runway (pose),
                            # constellation (frame), freeCamera, intake (server-only dispatch),
                            # intakeSchema (shared validator), seo, math, debug
  hooks/ · types/
  content/                  # All copy and data: site, home, consultancy, engineering, about, contact, pillars
public/og-image.png         # The card shown when a link is shared; named for every page by pageMeta()
scripts/                    # check-palette.mjs, checkpoint.mjs
docs/design-report.md       # Why the redesign looks the way it does
```
Rules:
- **Shaders live in `.glsl.ts` files** exporting strings. One material per file.
- `app/` files contain routing, metadata and page composition only.
- `webgl/` never imports from `components/`. `components/` never imports three. The **store is the only bridge**.
- **Content is data.** Every sentence a visitor reads lives in `content/*.ts`; components take it as props.
- Path alias `@/*` → `src/*`.

---

## 1. Positioning, Voice & Visual Tokens

### 1.1 Positioning
Sebra is **a premium AI consultancy and engineering partner that turns business problems into intelligent, production-ready systems.** The statement, used verbatim: **AI strategy. Intelligent engineering. Real business impact.**

Every page has to leave three things understood:
1. We understand business problems.
2. We know how to architect and engineer intelligent solutions.
3. We take those solutions from strategy to production.

Sebra is not presented as a generic IT agency, a web shop or an "AI automation agency". AI Consultancy and AI Engineering are the two disciplines and each has its own page; the five systems (§4.3) are where the disciplines are applied. The rev 1 thesis stays as the method: **operational compression**, the removal of wasted time, capital and manual energy.

**Voice.** Confident, concise, technically credible. Outcomes before technology: a capability is described by the problem it solves, never as a list of tools. No "we leverage the power of AI". **Wordplay is part of the brand**: a heading makes a plain statement and an italic aside turns it ("Built to run. *Not to demo.*"). Puns live in headlines, asides, pager lines and the 404. They never appear in labels, instructions, form errors or anything a person needs in order to act.

**Nothing is invented.** No clients, case studies, testimonials, statistics, team members, offices, prices, timelines or reply-time promises unless the owner supplies them. A figure that is conceptual says so in its caption. The contact address comes from the environment and is left out when unset (§4.4). There is no `/work` page until there is real work to show on it.

### 1.2 Color tokens
Defined once in `globals.css` under `@theme`, consumed as Tailwind utilities. Shaders read the solid values from `src/webgl/utils/palette.ts`, which mirrors the CSS tokens; `npm run check:palette` fails if they drift. Never retype a hex.

| Token | Value | Use |
|---|---|---|
| `--color-obsidian` | `#060608` | Page root and canvas clear color. In the DOM only on `<body>`. |
| `--color-sheet` | obsidian at 99.6% | Every full-bleed surface over the stage: panels, bars, solid header, menu (§2.4). |
| `--color-carbon`, `-2..5` | `#0D0E12`, `#0F1015`, `#111217`, `#0E1014`, `#121318` | WebGL floor tones per pillar (max ΔL ≈ 2%). Not used in the DOM. |
| `--color-plate`, `-2..5` | the carbons at 99.6% | Boxes over the stage: figure frames, cards, the intake terminal. |
| `--color-hairline` | `rgba(255,255,255,0.06)` | Default borders, grid minor lines. |
| `--color-hairline-strong` | `rgba(255,255,255,0.12)` | Box borders, chapter rules, grid major lines, leader lines. |
| `--color-hairline-bright` | `rgba(255,255,255,0.24)` | Hover borders, link underlines at rest. |
| `--color-ink` | `#EAE8E3` | Headlines, primary text, wordmark, solid buttons. |
| `--color-mist` | `#A9ACB4` | Body copy and asides (8.9:1 on obsidian). |
| `--color-slate` | `#80848E` | Mono labels and telemetry (5.4:1 on obsidian, so AA at 11px). |
| `--color-signal` | `#C4D4E0` (cold surgical silver) | **Active states only**: the active pip, the selected mark, focus outlines. Never a fill for a surface, never body text, never a gradient. |

The palette is obsidian monochrome by the owner's decision of 2026-11-19 ("Skip safety orange"). The accent is one token: changing `--color-signal` (and its mirror in `palette.ts`) re-accents the whole site.

### 1.3 Visual rules (non-negotiable)
- Monolithic obsidian glass and CAD hairlines. Geometry reads as engineered, not illustrated.
- **Banned:** gradients, glow or bloom, colored section backgrounds, glassmorphism blur, drop shadows, emoji, stock imagery, floating blobs, rounded cards, spring / bounce / elastic easing, overshoot.
- All borders are 1px hairlines. Radius is `0` everywhere.
- Structure is information. A number marks a real sequence (sheets in the set, chapters on a page, steps in a process); an eyebrow names what follows. Nothing is numbered or labelled for decoration.
- No section is three identical cards in a row. A chapter picks the form its content has: a comparison, a ledger, a sequence, a diagram, a list of questions.
- Grain: optional 2–3% static film grain in the canvas only, never animated noise on the DOM.

### 1.4 Typography
Two voices and no third: **the serif argues, the mono measures.**
- **Serif: Newsreader** (variable, optical-size axis) via `next/font/google`, CSS var `--font-newsreader`, exposed as `--font-serif`. Headlines, body, everything a person reads as prose. The roman is preloaded; the italic (`--font-newsreader-italic`) loads on demand and is the aside voice.
- **Mono: IBM Plex Mono** 400 / 500, CSS var `--font-plex-mono`, exposed as `--font-mono`. Uppercase, tracking `+0.05em`. Labels, indices, telemetry, captions, controls. Never below 11px. `mono-plain` is the same face without forced caps, for values a person typed or has to read closely.
- The families are tokens. To change a face, change the import in `layout.tsx` and nothing else. The reference site's own typefaces could not be measured from the build environment (docs/design-report.md); if they are identified later, a licensed equivalent drops in here.
- **Wordmark:** geometric uppercase SEBRA, rendered only through `src/components/ui/SebraWordmark.tsx` (hand-built SVG paths matching the supplied logo, `fill="currentColor"`, `aria-label="SEBRA"`). The master SVG later replaces the paths inside this one component. Never re-typeset in a font.

| Role (utility) | Size | Weight · tracking · leading |
|---|---|---|
| `display` | `clamp(52px, min(1.1rem + 9.2vw, 17svh), 168px)` | 300 · −0.035em · 0.95 |
| `heading-2` | `clamp(38px, 1.7rem + 2.9vw, 78px)` | 300 · −0.035em · 1.02 |
| `heading-3` | `clamp(28px, 1.45rem + 1vw, 40px)` | 350 · −0.026em · 1.1 |
| `heading-4` | `clamp(22px, 1.2rem + 0.45vw, 28px)` | 380 · −0.018em · 1.18 |
| `lead` | `clamp(21px, 1.15rem + 0.5vw, 27px)` | 350 · −0.014em · 1.36 |
| body | `clamp(17px, 1rem + 0.16vw, 19px)` | 400 · −0.003em · 1.58 |
| `text-small` | 15px | body metrics |
| `mono` `text-mono-sm` / `text-mono-xs` | 12px / 11px | 400 · +0.05em · 1.4 |

The display size is capped by viewport height (`17svh`) so a hero fits the first screen of a short laptop. Prose measures stay under about 64 characters. Headings use `text-wrap: balance`, paragraphs `pretty`. Bracket notation is kept for instrument controls: `[ MENU ]`, `[ SOUND: ON ]`, `[ BLUEPRINT MODE ]`, `[ BACK ]`.

### 1.5 Layout
- `shell`: max width 1560px, gutter `clamp(20px, 4.4vw, 64px)`.
- `grid-page`: 4 columns (gap 16px) below `lg` (64rem), 12 columns (gap 24px) from `lg`. `lg` is the one switch between the phone / tablet layout and the desktop layout.
- Vertical rhythm: `--spacing-section: clamp(80px, 9.4vw, 148px)` above and below a chapter. Header height `--spacing-header`: 64px, 56px below `lg`.
- `short` variant (`width ≥ 64rem and height ≤ 880px`): tightens hero spacing on laptop screens so the headline, lead, actions and title block all fit the first screen.
- **Figures size themselves by their own width**, not the window's. `Figure` is a size container (`@container`); diagrams, the ledger and the intake switch layout with container variants (`@md`, `@[53rem]`, …), so the same component is right in a 12-column chapter, a 7-column aside and a phone.
- Touch targets are at least 44px below `lg`. No horizontal scrolling at any width from 320px.

**Page anatomy.** The site reads as a drawing set: six sheets, one subject (the monolith).
```
PageHero      stage window. Eyebrow, display headline in masked lines, lead, actions.
              Title block: SHEET nn / 06, "On this page" index (desktop), live telemetry.
ChapterBar    below lg only. Sticks under the header: chapter nn / nn, its name, reading progress, [ INDEX ].
Chapter × n   panel. Top rule, sticky margin mark (number + name), title with its aside, intro, one body form.
ClosingCta    stage window. The page's one ask.
Pager         panel. NEXT SHEET: number, title and line of the next sheet in the set.
SiteFooter    panel. The statement, the sheet list, the calls to action, full-width wordmark.
```

---

## 2. Persistent WebGL Backbone & State Bridge

### 2.1 Layer architecture
```
<html> <body class="bg-obsidian">
  <Stage/>   position:fixed; inset:0; z-index:0;  pointer-events:none (canvas receives via eventSource)
  <main>     z-index:5; normal flow; Lenis-scrolled DOM content (PageFrame)
  <Hud/>     position:fixed; inset:0; z-index:10; pointer-events:none; children opt in with pointer-events:auto
```
- `<Stage/>` is mounted in `app/layout.tsx` and **never unmounts** across route changes. Client-only.
- Canvas: `dpr={[1, 1.5]}` (1 on touch), `gl={{ antialias:false, powerPreference:'high-performance', alpha:false }}`, `flat` on and `linear` off so token hex values render exactly as the CSS. Clear color = obsidian.
- **The canvas runs `frameloop="never"`** and is advanced from `gsap.ticker` after Lenis has written the scroll position, so the DOM and WebGL read the same inputs in the same frame. `advance()` takes seconds (gsap's ticker time), which is what `useFrame` deltas expect.
- R3F `eventSource={document.body}` + `eventPrefix="client"` so DOM overlays don't block 3D raycasting.
- `RouteSync` writes `currentRoute` and `routeQuery` from the URL. `SceneDirector` (inside the canvas) crossfades the three always-mounted scenes with a uniform-driven dissolve; nothing heavy remounts.
- `SiteHeader` and `SiteMenu` live in the HUD. `<main>` is `inert` while the menu is open, and is not drawn once the menu has covered it (§2.4).

### 2.2 Zustand store contract (`src/store/sebra.ts`)
```ts
type ViewMode = 'constellation' | 'editorial' | 'blueprint';

interface SebraState {
  // Discrete (React may subscribe with selectors)
  currentRoute: string;
  routeQuery: string;                // query string of the current URL, without "?"
  activePillar: PillarId | null;     // '01'..'05'
  viewMode: ViewMode;
  focusedCardId: string | null;
  audioEnabled: boolean;
  bootProgress: number;              // 0..100, preloader only
  sceneReady: boolean;
  bootComplete: boolean;             // preloader finished: releases the hero reveal
  diving: boolean;                   // home → systems camera dive in progress
  zoomPillar: PillarId | null;       // constellation → pillar camera zoom in progress
  menuOpen: boolean;                 // full-screen navigation (below lg)
  dispatchCount: number;             // intake briefs delivered this session; each fires lock()
  // Transient (written every frame; NEVER selected in React components)
  scrollProgress: number;            // 0..1 for the current route
  scrollVelocity: number;            // Lenis velocity, damped
  cursorPosition: { x: number; y: number; nx: number; ny: number }; // px + NDC, mutated in place
  runway: { t; height; colWidth; openers; version }; // tilt + measured layout (§4.3)
  stageWindows: number;              // stage windows near the viewport; 0 pauses the canvas (§2.4)
  // Actions: setRoute, setRouteQuery, setViewMode, setActivePillar, focusCard, toggleAudio,
  // setAudioEnabled, setBootProgress, setSceneReady, setBootComplete, setDiving, zoomToPillar,
  // finishZoom, setMenuOpen, markDispatched
}
```
Rules:
- Built with `createStore` + `subscribeWithSelector`; exported hook `useSebra(selector)` for discrete fields only.
- **Transient fields** are read via `sebraStore.getState()` inside `useFrame` / `gsap.ticker`, or mirrored into refs via `subscribe`. No `useSebra(s => s.scroll*)` or `s.cursor*` in any component.
- Writes come from exactly one producer each: Lenis → scroll fields; the pointer listener → cursor; `StageWindow` → `stageWindows`; UI actions → discrete fields.
- Discrete transitions trigger timelines in **one** place each (`runway/` for the DOM, `SceneDirector` for WebGL, `PageFrame` for the page fade), all subscribed to the same store change so they start on the same frame.

### 2.3 Performance & boot
- Field targets: LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1. Frame budget on a mid laptop: < 6ms GPU, < 4ms JS.
- **The page never waits for WebGL.** Headlines and copy are server-rendered HTML; the canvas, cursor and sound arrive after hydration. Without JavaScript every page is readable and every link works.
- Geometry is **procedural** (instanced lines, `BufferGeometry` built in code). No models, no textures. Draw calls < 80. No post-processing stack.
- **Boot sequence** `SEBRA // 00—100%`: plays **once per tab** (sessionStorage `sebra:booted`, read by an inline script before first paint). Progress is real work: fonts (20%) + stage mount, `gl.compile` for every scene and the first frame (80%). **It never keeps a visitor from a page that is already readable.** Its times are counted from the start of the navigation (the overlay is in the server HTML, so it is on screen from first paint): it shows for at least 1.2s and holds the page for at most 2.2s, after which the page opens and the stage fades in when it is ready. If the app has not started by 2s (a slow connection, or a script that failed), the inline script drops the preloader and releases every reveal, and the sequence does not play in that tab.
- No shader may compile after boot (the checkpoint counts programs).
- **Touch / mobile** (`pointer: coarse` or width < 768px): the monolith scene at `dpr={1}` in its portrait pose, behind a 2D layout built for the phone. No custom cursor. Blueprint mode and its toggle are not offered.
- Rendering stops when `document.hidden`, and whenever no stage window is in reach (§2.4).
- Client JavaScript is kept to what a page needs: sections are server components unless they hold state.

### 2.4 The stage under the page
- A **stage window** (`<StageWindow>`) is a transparent section: the fixed canvas shows through it. Heroes and closing calls to action are stage windows, plus the systems teaser on the home page. Everything else is a **panel** (`panel` utility) that slides over the stage and hides it.
- Each stage window reports to the store when it is within 20% of the viewport. While the count is zero on an editorial sheet the canvas stops rendering (12 tail frames first, so the last state is drawn). `/systems`, the boot sequence and the dive always render.
- **Nothing above the stage is fully opaque.** Surfaces use `bg-sheet` / `bg-plate*` (99.6%), never `bg-obsidian` / `bg-carbon*`. Reason: a fully opaque layer lets the browser skip drawing what is behind it, and Chromium 158 (the build used for testing, software GL) was measured skipping the wrong part of a WebGL canvas, so the monolith vanished from a stage window while an opaque panel or box was also on screen. At 99.6% the canvas is always composited whole, and what the stage adds through a sheet rounds to nothing (its brightest pixel on an editorial sheet measured 123 of 255, which is under half an 8-bit level at 0.4%). Ink text directly behind a sheet would reach one level, so the two covers that fill the whole view deal with it themselves: `PageFrame` stops drawing the page once the menu has covered it and brings it back as the menu starts to close, and the preloader is solid obsidian until it starts to wipe, when it becomes a sheet (the one exception to this rule, and only while nothing else can be seen). Bars that text scrolls under (the header, the chapter bar and its index) accept that one level. `npm run check:palette` rejects the solid utilities in DOM code, and `npm run checkpoint` verifies with a test pattern that the stage is visible through every stage window, and that the page is not drawn behind the open menu.
- **The monolith has a pose per sheet** (`webgl/utils/monolithPose.ts`: position as fractions of the view, scale, squash, roll, spin), with a separate set for portrait viewports so it never sits behind small text. A route change eases it from one pose to the next: that is the page transition. The 404 sheet presses it flat.
- Scroll velocity adds spin (capped at 0.7 rad/s) on top of the rest rotation (< 2°/s), and the cursor moves it by parallax only.

---

## 3. Motion, Cursor & Web Audio Synthesis

Motion explains or responds. It never delays access to content, and the site is complete with all of it switched off.

### 3.1 Scroll & easing
- One Lenis instance (`src/lib/scroll.ts`), driven by `gsap.ticker` (`lenis.raf(time*1000)`, `lagSmoothing(0)`), with `lenis.on('scroll', ScrollTrigger.update)`. Lenis writes `scrollProgress` / `scrollVelocity` to the store.
- In-page links (`AnchorLink`) scroll through Lenis and move focus to the target. Clearing the fixed header is the stylesheet's job: `scroll-padding-top` on the root, which Lenis reads. Do not add a JS offset as well.
- **Allowed eases:** `power4.out`, `expo.out` (and their `.inOut` for camera-only moves). **Banned:** `back`, `elastic`, `bounce`, any spring physics.
- Standard durations: micro 0.18s · UI 0.45s · section 0.9s · camera / tilt 1.4s. CSS mirrors them as `--ease-out-4` and `--ease-expo`.
- Lenis is stopped during the boot sequence, the dive, card inspection and while the menu is open.

### 3.2 Crosshair cursor reticle
- DOM-based (in `<Hud/>`); the native cursor is hidden on fine pointers only, and only while the reticle is live.
- Crosshair: 1px ink lines with a center gap, plus a 3px signal dot. Position damped (`lerp 0.25` per frame) via the transient store; no React re-render. Telemetry beside it in mono: `X 0412 · Y 0188`.
- **Magnetic corner-lock:** on elements with `data-magnetic`, four L-shaped brackets animate from the cursor to the element's corners (`expo.out`, 0.35s) and the crosshair is pulled up to 6px toward the center. On leave, the brackets collapse back.
- `data-cursor="text|drag|inspect"` swaps the label (`[ READ ]`, `[ DRAG ]`, `[ INSPECT ]`).

### 3.3 Web Audio engine (`src/lib/audio.ts`)
Zero audio files. A singleton with a lazily created `AudioContext`, a master `GainNode` (−12 dB) and a `DynamicsCompressorNode`.

| Sound | API | Recipe |
|---|---|---|
| `tick()` hover detent | noise buffer → highpass 4–6 kHz → gain env | ~8 ms, 0.5 ms attack, exp decay. Throttled to ≥ 40 ms apart. |
| `click()` actuation | sine ~90 Hz body (18 ms) + bandpassed noise transient 2–3 kHz (4 ms) | Fired once, by a delegated listener, for links, buttons and `data-magnetic` controls. |
| `lock()` latch | two transients 28 ms apart + short 60 Hz thunk | Fired by store transitions, not by components: view mode, card focus, dive, menu, intake dispatch. |
| `drone` ambient | 2 detuned oscillators (~55 Hz + 55.4 Hz) → lowpass | Cutoff 180→520 Hz and gain −42→−30 dB mapped from `abs(scrollVelocity)`, smoothed with `setTargetAtTime`. |

- **Unlock:** the first `pointerdown` / `keydown` creates or resumes the context. Before that, all calls are no-ops.
- **Indicator:** `[ SOUND: ON ]` / `[ SOUND: OFF ]` in the header (desktop) and in the menu (below `lg`); signal pip lit when on. Preference persisted in `localStorage`.
- Default after unlock: on, drone fading in over 2s. Off mutes the master with a 120 ms ramp.
- `prefers-reduced-motion`: the drone stays off; UI sounds are still allowed.

### 3.4 Reveals and page transitions
- **Content is visible by default.** An inline script adds `.js` to `<html>` before first paint, which arms the hidden states in `globals.css`; `RevealScope` (one `IntersectionObserver` per page) releases each element once, as it enters the viewport.
- Four reveals, all CSS, all one-shot: `data-reveal="lines"` (headline lines rise from behind their own baseline, 80ms stagger), `"rule"` (a hairline draws from the left), `"fade"`, `"wipe"` (the footer wordmark, clipped in from the left).
- **Page entry** (`HeroReveal`): on the first load the headline waits under the preloader and rises as it wipes away; on a client navigation it plays immediately; on a reload in a booted tab it does not play at all, so server-rendered text is never hidden and shown again.
- **Page transition:** the monolith eases to the next sheet's pose while the new hero's lines rise. The DOM is not held back.
- **The dive:** `[ ENTER SYSTEMS ]` sets `diving`; `SceneDirector` runs the camera into the monolith, `PageFrame` fades the DOM out and back (`expo.out`, 0.6s), `RouteSync` clears `diving` when `/systems` mounts.
- `prefers-reduced-motion`: reveals are off (everything is simply there), the preloader cuts, the dive is a plain navigation, the monolith takes its pose without easing, tilt is an instant cut.
- Hover and focus feedback uses color and hairlines only, at the micro duration. Nothing moves on hover except the cursor brackets and the pager's title, which leans 12px toward the next sheet.

---

## 4. Site Map

### 4.1 Sheets, navigation and calls to action
| Sheet | Route | Purpose |
|---|---|---|
| 01 Threshold | `/` | The positioning, the two disciplines, how an engagement runs, the compression schematic, the way into Systems. |
| 02 AI Consultancy | `/ai-consultancy` | Where AI earns its place: opportunity, readiness, architecture, governance. |
| 03 AI Engineering | `/ai-engineering` | How the system is built to run: architecture, capabilities, a traced request, delivery. |
| 04 Systems | `/systems` | The five pillars on the three-state runway (§4.3). |
| 05 About | `/about` | The thesis, the opinions, what Sebra is and is not. |
| 06 Contact | `/contact` | The Diagnostic Intake (§4.4). |
| | 404 | "This page has been compressed." |

The set, its order, titles and pager lines are data in `content/site.ts`. Solutions, Industries and Insights from the brief are deliberately not pages: Systems already answers "solutions", and industries and insights need real client work and real articles first.

- **Header** (HUD, fixed): wordmark · Consultancy · Engineering · Systems · About · sound toggle · `Book a consultation`. Transparent over a hero, solid once the page has scrolled 24px. Below `lg` the links move into a full-screen menu (`[ MENU ]`): a dialog listing all six sheets, the primary call to action and the sound toggle, with a managed focus cycle, Escape to close and focus returned to the button.
- **Calls to action** are named once (`cta` in `content/site.ts`) and reused: `Discuss your AI strategy` → `/contact?intent=strategy` · `Explore AI engineering` → `/ai-engineering` · `Build with Sebra` → `/contact?intent=build` · `Book a consultation` → `/contact?intent=consultation`. The intent preselects the engagement type in the intake.
- Every page carries: one `<h1>`, a canonical URL, Open Graph and Twitter fields with the sharing image (`pageMeta()` in `lib/seo.ts`), a skip link, landmarks, and its place in `sitemap.xml`. The layout emits `Organization` JSON-LD containing only verifiable facts.

### 4.2 `/` Threshold
- **Hero:** the monolith standing to the right of the headline (obsidian slab, fresnel edge shader, hairline wireframe ghost offset by a few mm, registration marks).
- **Position statement:** the three lines of the statement, each with what it means in practice.
- **Two disciplines:** Consultancy and Engineering side by side as two halves of one engagement, each linking to its page.
- **Pipeline figure:** the engagement as stages from question to production; selecting a stage shows what happens there and what it produces.
- **Compression schematic** (kept from rev 1): three inputs (Time / Capital / Manual energy) compress as the visitor scrolls or drags; readouts update in mono. A hidden native range input makes it keyboard and screen-reader operable.
- **Systems teaser** (stage window): the five pillars and `[ ENTER SYSTEMS ]`, which runs the dive (§3.4).

### 4.3 `/systems` — three states
Pillars (canonical data in `content/pillars.ts`):
`01 // Applied AI & Automation` · `02 // Custom Software & Web` · `03 // Commerce & Ops` · `04 // Spatial & PropTech` · `05 // Audits & Verification`

**Persistent left index rail** (desktop): mono list of the five pillars, active pillar in ink with a signal pip. Clicking jumps to that pillar in the current state.

**State 1 — Constellation (`viewMode: 'constellation'`).** WebGL node network: 5 pillar clusters linked by hairline edges, labels in mono (drei `<Html portal>` into `[data-stage-root]`). Hover brightens a cluster (`tick()`). Click: the camera zooms into the cluster (`expo.inOut`, 1.4s), `lock()`, then editorial at that pillar.
- The clusters are laid out for the view by one function, `constellationFrame()` in `src/lib/constellation.ts`, which the line of copy under them also reads: a **ring** in landscape, fitted between the index rail and the right edge; a zigzag **column** in portrait; a **row** on a wide, short view (a phone on its side). Below `md`, and in the row, labels use the pillar's short name. No cluster or label may be cut off by an edge, sit under the rail or overlap another label.

**State 2 — Flat editorial (`viewMode: 'editorial'`).** Per-pillar sections with cards on `plate` and hairline borders; the canvas dims to a faint grid. Bottom-left toggle `[ BLUEPRINT MODE ]`.

**State 3 — Tilted blueprint runway (`viewMode: 'blueprint'`).** The editorial column tilts to `rotateX(~55°)` in a `perspective: 1400px` stage and scroll moves it along the runway.
- The column is `position:fixed` and moved by `translateY(-scrollY)` in every state; a spacer gives Lenis a normal document height.
- `src/lib/runway.ts` is the single pose function (tilt `t` → angle / scale / pivot / z) used by both the DOM column and `BlueprintGridScene`, whose camera FOV is derived from the CSS perspective (`webgl/utils/cameraMatchCss.ts`). DOM cards sit on the WebGL grid within 1px at rest, mid-scroll, after resize and after toggling both ways.
- Grid: minor / major hairlines, depth markers every 1500 "mm", meter ticks on both edges (drawn as 500px segments), flanking wireframe schematics that parallax slower than the runway. The per-pillar tonal shift is drawn on the WebGL floor; DOM sections stay transparent.
- **Leader lines:** SVG cubic Béziers from the rail item to the visible opener and its cards, recomputed per frame in one `gsap.ticker` callback.
- **Card inspection:** clicking a card lifts it out of the plane (FLIP to an upright centered panel), the backdrop dims, Lenis stops, `lock()`. `Esc` / `[ BACK ]` reverses it.
- **The runway ends with `RunwayEnd`**: the sheet's one ask and the link to the next sheet, so Systems leads somewhere like every other page. It is part of the column, so it lies on the plane in blueprint mode. The sheet's `<h1>` is the line under the constellation; the pillar titles are its `<h2>`s.
- The header is solid over the tilted runway and clear over the constellation.

### 4.4 `/contact` — Diagnostic Intake
The intake is the Contact sheet, not an overlay. A three-step terminal (`components/intake/IntakeTerminal.tsx`), keyboard-first, each step validated before the next:
1. **Friction vector:** Time · Capital · Manual energy (one or more).
2. **Engagement:** AI strategy, AI engineering, strategy then build, or not sure yet (preselected from `?intent=`), and optionally which of the five systems it touches.
3. **Dispatch:** name, email, company (optional), context.

**`POST /api/intake`** (Node runtime):
- One validator, `lib/intakeSchema.ts`, runs in the terminal and again on the server. Length caps: name 120, email 254, company 160, context 1200; body 16 KB.
- Responses: `400` empty or malformed JSON · `413` too large · `422` invalid fields (with a `fields` map) or a filled honeypot · `502` delivery failed · `200 { ok: true, mode }`.
- `RESEND_API_KEY` + `INTAKE_TO_EMAIL` set: email through Resend from `INTAKE_FROM_EMAIL` (default `intake@sebra.in`) with `reply_to` = the submitter. `INTAKE_WEBHOOK_URL` set: also POST the JSON record there; a webhook failure never fails the request.
- Nothing configured: **dry run**. The record is logged with an `[intake:dry-run]` prefix and the response says `mode: 'dry-run'`.
- **The confirmation tells the truth.** It says the brief was delivered only when the server delivered it, and says so plainly when it was a dry run that reached nobody. A filled honeypot is refused, not acknowledged.
- Environment: see `.env.example`. Real values only in `.env.local` or the host's settings. `NEXT_PUBLIC_SITE_URL` pins the public origin for canonical and sharing URLs; unset, a Vercel build uses the project's production domain and any other build uses `https://sebra.in` (`siteUrl` in `lib/seo.ts`). `NEXT_PUBLIC_CONTACT_EMAIL` is shown on the contact sheet and in the footer only when set.

### 4.5 Editorial sheets and their figures
Each sheet is composed in its `page.tsx` from the page anatomy (§1.5) and one body form per chapter:

| Form | Component | Use |
|---|---|---|
| Before / after | `Comparison` | What changes: the usual approach against Sebra's. |
| Ledger | `Ledger` | Capabilities as native `<details>` rows: the problem, the work, what is left behind. |
| Sequence | `Steps` | An ordered process. |
| Questions | `Questions` | Short answers to real objections. |
| Figure | `figures/*` | An interactive diagram inside a `Figure` frame. |

Figures explain, they do not decorate. Each has a numbered caption, works with the keyboard, states its selection in text (not color alone), and says when it is conceptual:
- **Pipeline** (home): the engagement, stage by stage.
- **Opportunity map** (consultancy): candidate uses plotted by value against feasibility; selecting a mark gives its reading.
- **Reference architecture** (engineering): lanes, nodes and wires of an agentic system; selecting a node says what it does and what breaks without it.
- **Request trace** (engineering): one request stepped through retrieval, generation, checks and logging.

The capabilities the brief lists for AI Consultancy and AI Engineering are all present in the two ledgers, each written as the problem it solves.

---

## 5. Checks

A change is done when all of these pass:
- `npm run build`, `npm run typecheck`, `npm run lint`.
- `npm run check:palette`: `palette.ts` matches the `@theme` tokens, and no DOM code uses a fully opaque surface (§2.4).
- `npm run checkpoint` against a debug build (`NEXT_PUBLIC_SEBRA_DEBUG=1 npm run build && npm start -- -p 3100`, then `BASE_URL=http://localhost:3100 npm run checkpoint`; needs Playwright, `CHROME_PATH` for a local Chrome or Edge). It drives the real site and asserts, among others: boot timing, the once-per-tab rule and the preloader's solid and sheet states; zero React re-renders for cursor and scroll; the canvas never remounts, pauses when covered and resumes at a stage window; the stage is visible through every stage window (test pattern); in-page links land under the header; the dive; DOM ⇄ WebGL grid alignment within 1px in every runway state; no shader compiled after boot; every sheet has one `<h1>`, unique ids and no horizontal overflow; figures and the ledger respond; the intake API's status codes and an end-to-end dry-run dispatch; the mobile menu's focus cycle and the inert, undrawn page behind it; the chapter bar; reduced motion; and a readable page with JavaScript disabled.
- A look at the pages in a browser at phone and desktop sizes. The checkpoint does not judge design.

History: rev 1 phases 1 to 3 (instrument core, threshold hero, systems runway) are merged or in PR 3. Rev 2 replaced the planned phase 4 (`/work`, intake overlay) with the redesign described here.

---

## 6. Working Rules for Claude
- Read this file before changing the site. Do not introduce libraries outside the stack without updating §0.
- Every color, type size, ease and duration comes from the tokens here. If a design needs a new one, add the token first.
- Copy and data go in `content/`. Do not invent business facts (§1.1); ask the owner or leave the slot out.
- Above the stage, use `bg-sheet` and `bg-plate*` only (§2.4).
- Keep shaders small and commented; one material per file.
- Do not claim a check passed unless it was run. Say what was not verified.
- When unsure whether a visual element is "on brand", default to removing it.
