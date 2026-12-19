# Design report: the 2026-12 redesign

Why the site looks and reads the way it does. The build contract is [CLAUDE.md](../CLAUDE.md); this is the reasoning behind it.

## What was studied, and how

| Source | How it was read | What that could and could not show |
|---|---|---|
| daqconsulting.com | Nine pages as text, plus its Awwwards nominee listing (18 Sep 2026) | Structure, copy patterns, interaction descriptions. **Not** its stylesheet: the build environment could not open the site in a browser, so its typefaces, sizes and spacing were never measured. |
| sebra.in | Could not be reached from the build environment | The repository at `main` plus the open Phase 3 pull request was treated as the current site. |
| This repository | Read in full, built and run | Everything below about "what stays". |

Nothing was copied from DAQ: no code, layout, graphics or sentences. What was taken is a set of principles.

## What makes DAQ's site effective

1. **One idea per screen.** A short headline that ends in a full stop, one supporting paragraph, then evidence. Nothing competes.
2. **It is a document, not a brochure.** Numbered sections, an "On this page" index, captions under diagrams. You always know where you are and how much is left.
3. **Diagrams do the explaining.** Its data platform draws itself as you scroll, and the diagrams say when they are conceptual rather than measured.
4. **Black and white throughout.** Hierarchy comes from type size, weight and space, so the one moving thing (a WebGL field behind the hero) carries all the atmosphere.
5. **Every page ends by asking for something**, and then offers the next page.
6. **Restraint is the luxury.** An opening animation that plays once, a sound toggle, no cookie banner.

## Adopt, adapt, redesign, keep

**Adopted as principles**
- Editorial structure: eyebrow, short headline, lead, then one form of evidence per section.
- Wayfinding that is real: page index, section numbers that count something, a pager to the next page.
- Honest figures: every diagram has a caption, and conceptual ones say so.
- Monochrome, with hierarchy from type.
- A closing ask on every page, and an intro that plays once per tab instead of on every load.

**Adapted for Sebra**
- DAQ's numbered sections became a **drawing set**. Sebra's world is the instrument and the blueprint, so the site is six numbered sheets, each with a title block (sheet number, page index, live telemetry) and chapters marked in the margin.
- Before / after comparisons became the opening argument of each discipline page ("AI as a side project" against "AI as an operating decision").
- DAQ's architecture diagrams became four figures of Sebra's own: an engagement pipeline, an opportunity map, a reference architecture and a request trace.

**Designed for Sebra, not borrowed**
- **The monolith is the page transition.** One object, one pose per sheet: standing on the home page, laid down like a plan on Consultancy, at working scale on Engineering, held still on About, stepped back on Contact, pressed flat on the 404. Moving between pages moves the monolith.
- **The ledger.** The ten consultancy and twelve engineering capabilities from the brief are rows you open, each written as the problem, the work and what you are left with. No grid of service cards.
- **The intake** as a three-step terminal that reports truthfully what happened to the brief.
- **The voice.** A plain statement, then an italic aside that turns it: "Built to run. *Not to demo.*" "Demos are easy. *Production is Tuesday.*" "A firm with *firm opinions.*"

**Kept from the current site** (the owner asked for the animations to stay)
- The persistent WebGL canvas and the obsidian monolith with its wireframe ghost.
- The crosshair cursor with magnetic brackets, and the synthesized sound (tick, click, lock, drone).
- Smooth scrolling, and scroll speed feeding the drone and the monolith's spin.
- The compression schematic, now on the home page with a keyboard control.
- `/systems`: constellation, editorial and the tilted Blueprint runway, with the camera dive into it.
- The boot sequence, now once per tab so it never stands between a returning visitor and the page.
- The intake API contract: Resend, optional webhook, dry run when unconfigured.

## Decisions that need the owner's eye

- **Typefaces.** The brief asks for "premium and elite fonts as used in DAQ". DAQ's actual faces could not be measured (above). The pairing here was chosen by rendering sixteen candidate pairings on a specimen sheet: **Newsreader**, a serif with an optical-size axis (a fine, high-contrast cut at headline sizes and a sturdier one at text sizes), with **IBM Plex Mono** kept from the approved spec for everything measured. Both are open-licensed and self-hosted by the build. The families are two tokens in `layout.tsx`; if DAQ's faces are identified, a licensed equivalent is a small change.
- **Colour.** The brief mentions a "black and dark-orange direction". The repository has no orange anywhere, the supplied logo is white on black, and on 2026-11-19 the owner chose cold silver (`#C4D4E0`) over orange. The redesign keeps obsidian, ink and that one silver accent. The accent is a single token.
- **Site structure.** Home, AI Consultancy, AI Engineering, Systems, About, Contact. Solutions, Industries and Insights are not pages yet: Systems already answers "solutions", and the other two need real client work and real articles, which the brief says not to invent.
- **Draft copy.** All copy is new. Process steps, deliverables and lines such as "A person reads every brief." describe a way of working and should be confirmed or corrected. The footer says "No cookies. No analytics.", which is true of this build and must stay true or be changed.
- **No invented facts.** There are no clients, numbers, team, address, prices or timelines on the site. A contact address is shown only if one is set in the environment.

## The desktop experience

A 12-column grid in a 1560px shell. The hero gives the left to a display headline in the serif and the right to the monolith; a title block along the bottom carries the sheet number, the page index and telemetry. Chapters slide over the stage as dark sheets with a sticky mark in the margin, and the stage returns for the closing ask. The header is clear over a hero and solid once you scroll. On short laptop screens the headline scales with the window's height so the first screen always holds the headline, the lead, the actions and the title block. Measured by script at 1024, 1180, 1280, 1366, 1440, 1536, 1920 and 2560 wide; read by eye at 1024, 1440 and 1920.

## The mobile experience

Designed as its own product, not a narrowed desktop.
- A full-screen menu with the six sheets in large type, the primary action and the sound toggle.
- A slim chapter bar under the header: which chapter you are in, how far through the page you are, and an index.
- The monolith takes a portrait pose at the edge of the screen, so it is never behind small text.
- Diagrams change form instead of shrinking: the architecture drawing becomes a grouped list, the opportunity map stacks its reading under the plot.
- 44px controls, no cursor, no tilt, one pixel ratio for the canvas.
- The Systems constellation has a layout for each shape of screen: a ring on a desktop, a column on a phone, a row on a phone held on its side.
- No horizontal scrolling from 320px up. Measured by script at 320, 360, 375, 390, 402, 430, 600, 768 and 834 wide; read by eye at 375 and 390, and at 844 by 390 with the phone on its side.

## Motion

Motion either explains (a figure stepping through a request, the schematic compressing) or responds (cursor brackets, the monolith's spin following scroll speed). Reveals are one-shot: headline lines rise from a mask, hairlines draw. Nothing is hidden unless JavaScript is running, nothing waits on WebGL, and with reduced motion switched on the site is still complete.

The opening sequence never holds a page that is already readable. Its clock starts with the navigation: it shows for at least 1.2 seconds, holds the page for at most 2.2, and on a connection too slow to start the app within 2 seconds it steps aside and leaves the server-rendered page.

## How it was built

1. Tokens first (`globals.css`), then page anatomy components, then pages composed from content files.
2. All copy is data in `src/content`, so the owner can edit words without touching layout.
3. Text is server-rendered; the canvas, cursor and sound attach after hydration.
4. No new dependencies.
5. Two bugs from the earlier phases were fixed on the way: the canvas clock ran a thousand times too fast after a manual frame advance, and long Blueprint rails were dropped by the software renderer.
6. Surfaces laid over the WebGL stage are 99.6% opaque instead of solid. The test browser was measured leaving part of the canvas undrawn next to a fully opaque layer, so the monolith disappeared from see-through sections. The rule, its one exception and the check that guards it are in CLAUDE.md §2.4. It has not been confirmed on a real GPU, where the workaround may be unnecessary but is harmless.

## What was and was not verified

Verified by running the built site in headless Chromium 158 (software rendering, local server):

- The automated checkpoint (CLAUDE.md §5): 90 of 90 checks.
- A 17-size layout sweep of every page, 320 to 2560 wide: no horizontal overflow, clipped text, off-screen controls, small touch targets or console errors.
- A pixel test that the WebGL stage is visible wherever the page is see-through: 486 scroll positions on six pages at seven sizes.
- The Systems constellation at 15 sizes: no label cut off, overlapping another or under the index rail.
- Keyboard only: the tab order of every page at desktop and phone size, the skip link, the contact intake from first field to confirmation, and Blueprint card inspection.

Lab timings, same browser. They show the shape of the load, not what a visitor's device will do.

| Profile | First paint | Page readable | Layout shift |
|---|---|---|---|
| Phone, slow 4G (1.6 Mbps), CPU slowed 4x | 0.7 to 0.9s | 2.0s (the opening sequence steps aside) | 0 to 0.025 |
| Phone, 4G (9 Mbps), CPU slowed 2x | 0.4s | 1.85s (headline uncovered by the wipe) | 0 |
| Desktop, local | 0.1 to 0.2s | 1.6s (the opening sequence runs its 1.2s, then the wipe) | 0 |

Chrome's own LCP number for these loads is the first paint, because it counts text painted under the opening sequence. "Page readable" is the honest figure. Taps on the 4x-slowed phone were answered in 40 to 145ms; the first tap of a visit took 200 to 250ms because it also starts the sound engine.

A page transfers about 475 kB of JavaScript, of which about 250 kB is the WebGL stage and loads after the page is usable, and 293 kB of fonts. The two Newsreader files carry the optical-size axis, which is what gives the display sizes their cut; dropping it from the italic would save weight at some cost to the large asides.

Not verified: real devices and real GPUs, Safari and Firefox, field performance, and email delivery through Resend (no keys in the build environment, so the intake was exercised as a dry run).
