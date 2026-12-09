// Phase 1–3 checkpoints (CLAUDE.md §5). Run against a build made with NEXT_PUBLIC_SEBRA_DEBUG=1:
//   NEXT_PUBLIC_SEBRA_DEBUG=1 npm run build && npm start -- -p 3100 &
//   BASE_URL=http://localhost:3100 npm run checkpoint
// Optional: CHROME_PATH=/path/to/chrome (e.g. Edge on Windows), SHOTS_DIR=./checkpoint
import { createRequire } from 'node:module';
// Plain require so a global Playwright install (NODE_PATH) works too; not a project dependency.
const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE_URL ?? 'http://localhost:3100';
const SHOTS = process.env.SHOTS_DIR ?? 'checkpoint';
mkdirSync(SHOTS, { recursive: true });

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
};

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--autoplay-policy=no-user-gesture-required'],
});

// Desktop
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()} @ ${m.location().url}`));

const dbg = () => page.evaluate(() => ({ ...window.__SEBRA__ }));
const st = () =>
  page.evaluate(() => {
    const s = window.__SEBRA_STORE__.getState();
    return { route: s.currentRoute, ready: s.sceneReady, boot: s.bootProgress, sp: s.scrollProgress, cx: s.cursorPosition.x, mode: s.viewMode, booted: s.bootComplete, diving: s.diving };
  });
const waitBoot = (p) =>
  p.waitForFunction(() => window.__SEBRA_STORE__?.getState().bootComplete === true, null, { timeout: 20000 });

const t0 = Date.now();
await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
check('preloader visible on first paint', (await page.locator('[data-sebra-preloader]').count()) === 1);
await waitBoot(page);
const bootMs = Date.now() - t0;
const s0 = await st();
check('boot reaches 100% after shader pre-warm', s0.boot === 100 && s0.ready);
check('boot sequence between 1.2s and ~3.5s', bootMs >= 1200 && bootMs < 3500, `${bootMs} ms`);
await page.waitForTimeout(1600);
check('preloader dismissed', (await page.locator('[data-sebra-preloader]').count()) === 0);
const clip = await page.locator('[data-wordmark]').evaluate((el) => getComputedStyle(el).clipPath);
check('wordmark mask fully revealed', /inset\(0(px|%)?( 0(px|%)?)*\)|none/.test(clip), clip);
check('canvas present', (await page.locator('canvas').count()) === 1);
const programsAtBoot = (await dbg()).programs;

// Zero React re-renders for transient fields
await page.mouse.move(100, 100);
await page.waitForTimeout(300);
const before = await dbg();
for (let i = 0; i < 60; i++) await page.mouse.move(100 + i * 12, 100 + i * 6);
for (let i = 0; i < 10; i++) {
  await page.mouse.wheel(0, 250);
  await page.waitForTimeout(40);
}
await page.waitForTimeout(800);
const after = await dbg();
const s1 = await st();
check('cursor field updates', s1.cx > 600, `x=${s1.cx}`);
check('scroll field updates (Lenis)', s1.sp > 0.05, `progress=${s1.sp.toFixed(3)}`);
check(
  'zero HUD/cursor React commits during pointer + scroll',
  after.hudCommits === before.hudCommits && after.cursorCommits === before.cursorCommits,
  `hud ${before.hudCommits}→${after.hudCommits}, cursor ${before.cursorCommits}→${after.cursorCommits}`,
);
await page.screenshot({ path: `${SHOTS}/threshold-scrolled.png` });

// Persistent canvas across routes
await page.mouse.wheel(0, -5000);
await page.waitForTimeout(600);
await page.screenshot({ path: `${SHOTS}/threshold.png` });
for (let i = 0; i < 3; i++) {
  await page.click('a[href="/systems"]');
  await page.waitForFunction(() => window.__SEBRA_STORE__.getState().currentRoute === '/systems');
  await page.waitForTimeout(400);
  await page.click('a[href="/"]');
  await page.waitForFunction(() => window.__SEBRA_STORE__.getState().currentRoute === '/');
  await page.waitForTimeout(400);
}
const nav = await dbg();
check('canvas never remounts across / ↔ /systems (3 round trips)', nav.stageMounts === 1, `stageMounts=${nav.stageMounts}`);

// Compression schematic compresses on scroll
const totalBefore = await page.locator('[data-schematic-total]').textContent();
await page.locator('[data-schematic]').scrollIntoViewIfNeeded();
for (let i = 0; i < 6; i++) {
  await page.mouse.wheel(0, 200);
  await page.waitForTimeout(60);
}
await page.waitForTimeout(900);
const totalAfter = await page.locator('[data-schematic-total]').textContent();
check('compression schematic responds to scroll', totalAfter !== totalBefore && totalAfter !== '−000%', `${totalBefore} → ${totalAfter}`);
await page.screenshot({ path: `${SHOTS}/threshold-schematic.png` });

// ENTER SYSTEMS dive
await page.mouse.wheel(0, -8000);
await page.waitForTimeout(800);
await page.screenshot({ path: `${SHOTS}/threshold-hero.png` });
await page.locator('a', { hasText: 'ENTER SYSTEMS' }).first().click();
await page.waitForTimeout(500);
const mid = await st();
check('dive started (diving=true, still on /)', mid.diving && mid.route === '/');
await page.screenshot({ path: `${SHOTS}/dive-mid.png` });
await page.waitForFunction(() => window.__SEBRA_STORE__.getState().currentRoute === '/systems', null, { timeout: 5000 });
await page.waitForTimeout(1800);
const end = await st();
check('dive lands on /systems and clears', end.route === '/systems' && !end.diving);
const mainOpacity = await page.locator('main').evaluate((el) => getComputedStyle(el).opacity);
check('DOM faded back in after dive', mainOpacity === '1', `opacity=${mainOpacity}`);
check('no shader programs compiled after boot', (await dbg()).programs === programsAtBoot, `${programsAtBoot} → ${(await dbg()).programs}`);
await page.click('a[href="/"]');
await page.waitForFunction(() => window.__SEBRA_STORE__.getState().currentRoute === '/');

// Audio after first click + store-driven lock()
await page.click('a[href="/systems"]');
await page.waitForFunction(() => window.__SEBRA_STORE__.getState().currentRoute === '/systems');
await page.waitForTimeout(1200);
const audioState = await page.evaluate(() => document.querySelector('[data-sebra-debug]')?.textContent ?? '');
check('audio context running after first click', /AUDIO\s+running/.test(audioState));

// ---- Phase 3: /systems runway ----
const align = (label) =>
  page.evaluate(() => {
    const rw = window.__SEBRA_STORE__.getState().runway;
    const w = window.innerWidth;
    const h = window.innerHeight;
    let worst = 0;
    let n = 0;
    for (const el of document.querySelectorAll('[data-reg]')) {
      const r = el.getBoundingClientRect();
      if (r.left < 0 || r.left > w || r.top < 0 || r.top > h) continue;
      const dx = (el.dataset.regSide === 'l' ? -1 : 1) * (rw.colWidth / 2 + 64);
      const q = window.__SEBRA_PROJECT__(dx, Number(el.dataset.regV));
      worst = Math.max(worst, Math.abs(q.x - r.left), Math.abs(q.y - r.top));
      n++;
    }
    return { worst, n };
  }).then((r) => {
    check(`DOM ⇄ WebGL grid aligned ≤1px (${label})`, r.n > 0 && r.worst <= 1, `${r.n} anchors, worst ${r.worst.toFixed(2)}px`);
  });

check('constellation is the default state', (await st()).mode === 'constellation');
await page.waitForTimeout(1200);
const labels = await page.evaluate(
  () => [...document.querySelectorAll('div.mono')].filter((d) => /NODES/.test(d.textContent) && getComputedStyle(d).visibility === 'visible' && Number(d.style.opacity) > 0.3).length,
);
check('constellation shows 5 pillar labels', labels === 5, `${labels}`);
await page.screenshot({ path: `${SHOTS}/systems-constellation.png` });

// Rail click in constellation: camera zoom into cluster 03, then editorial at pillar 03
await page.click('[data-rail-item="03"]');
await page.waitForTimeout(300);
check('rail click starts a cluster zoom', (await page.evaluate(() => window.__SEBRA_STORE__.getState().zoomPillar)) === '03');
await page.waitForFunction(() => window.__SEBRA_STORE__.getState().viewMode === 'editorial', null, { timeout: 4000 });
await page.waitForTimeout(800);
const z = await page.evaluate(() => {
  const s = window.__SEBRA_STORE__.getState();
  const o = s.runway.openers.find((x) => x.id === '03');
  return { active: s.activePillar, scroll: window.scrollY, target: o.v - 96 };
});
check('zoom lands in editorial on pillar 03', z.active === '03' && Math.abs(z.scroll - z.target) < 4, JSON.stringify(z));
await align('editorial');

// Blueprint tilt
await page.getByRole('button', { name: /BLUEPRINT MODE/ }).click();
await page.waitForTimeout(1800);
check('viewMode transition to blueprint', (await st()).mode === 'blueprint');
const enteredAt = await page.evaluate(() => window.scrollY);
await align('blueprint, at rest');
for (let i = 0; i < 4; i++) {
  await page.mouse.wheel(0, 300);
  await page.waitForTimeout(16);
}
await align('blueprint, mid-scroll');
await page.waitForTimeout(1200);
await align('blueprint, after scroll');
const leaders = await page.evaluate(() => [...document.querySelectorAll('[data-leader-lines] path')].filter((p) => p.getAttribute('d')).length);
check('leader lines drawn from rail', leaders > 0, `${leaders} paths`);
await page.screenshot({ path: `${SHOTS}/systems-blueprint.png` });

// Viewport resize keeps alignment
await page.setViewportSize({ width: 1100, height: 760 });
await page.waitForTimeout(900);
await align('blueprint, 1100×760');
await page.setViewportSize({ width: 1440, height: 900 });
await page.waitForTimeout(900);

// Toggle both directions mid-scroll without drift
const s1y = await page.evaluate(() => window.scrollY);
await page.getByRole('button', { name: /EXIT BLUEPRINT/ }).click();
await page.waitForTimeout(700);
await align('editorial, mid-toggle');
await page.waitForTimeout(1100);
await page.getByRole('button', { name: /BLUEPRINT MODE/ }).click();
await page.waitForTimeout(1800);
const s2y = await page.evaluate(() => window.scrollY);
check('toggle both ways keeps scroll position (no drift)', Math.abs(s2y - s1y) < 1, `${s1y} → ${s2y} (blueprint entered at ${enteredAt})`);
await align('blueprint, after round-trip toggle');

// Card snap inspection
const cardId = await page.evaluate(() => {
  for (const el of document.querySelectorAll('[data-card]')) {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    if (cx > 0 && cx < innerWidth && cy > 120 && cy < innerHeight - 120) return el.dataset.card;
  }
  return null;
});
if (cardId) {
  const box = await page.locator(`[data-card="${cardId}"]`).boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(1200);
  const insp = await page.evaluate(() => ({ id: window.__SEBRA_STORE__.getState().focusedCardId, panel: !!document.querySelector('[data-inspector]') }));
  check('card click snaps it up for inspection', insp.id === cardId && insp.panel, JSON.stringify(insp));
  await page.screenshot({ path: `${SHOTS}/systems-inspect.png` });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(900);
  const closed = await page.evaluate(() => ({ id: window.__SEBRA_STORE__.getState().focusedCardId, panel: !!document.querySelector('[data-inspector]') }));
  check('Esc reverses inspection', closed.id === null && !closed.panel);
} else check('card click snaps it up for inspection', false, 'no visible card');
check('no shader programs compiled after runway use', (await dbg()).programs === programsAtBoot, `${programsAtBoot} → ${(await dbg()).programs}`);

const p0 = await dbg();
check('stage still mounted once at end', p0.stageMounts === 1);
check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));

// Mobile: no reticle, native cursor
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
await mobile.goto(BASE + '/systems', { waitUntil: 'networkidle' });
await waitBoot(mobile);
const reticle = await mobile.evaluate(() => document.documentElement.classList.contains('has-reticle'));
check('mobile: custom cursor disabled', !reticle);
await mobile.getByRole('button', { name: /READ INDEX/ }).click();
await mobile.waitForTimeout(800);
check('mobile: blueprint toggle hidden', (await mobile.getByRole('button', { name: /BLUEPRINT MODE/ }).count()) === 0);
await mobile.screenshot({ path: `${SHOTS}/mobile-systems.png` });

// Reduced motion: boot still completes, dive is an instant route change
const rm = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
const rmErrors = [];
rm.on('pageerror', (e) => rmErrors.push(e.message));
await rm.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
await waitBoot(rm);
await rm.waitForTimeout(300);
check('reduced motion: preloader cut instantly', (await rm.locator('[data-sebra-preloader]').count()) === 0);
await rm.locator('a', { hasText: 'ENTER SYSTEMS' }).first().click();
await rm.waitForFunction(() => window.__SEBRA_STORE__.getState().currentRoute === '/systems', null, { timeout: 3000 });
check('reduced motion: ENTER SYSTEMS navigates without a dive', !(await rm.evaluate(() => window.__SEBRA_STORE__.getState().diving)));
check('reduced motion: no page errors', rmErrors.length === 0, rmErrors.join(' | '));

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
