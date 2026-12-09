// Phase 1 checkpoint (CLAUDE.md §5). Run against a build made with NEXT_PUBLIC_SEBRA_DEBUG=1:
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
    return { route: s.currentRoute, ready: s.sceneReady, boot: s.bootProgress, sp: s.scrollProgress, cx: s.cursorPosition.x, mode: s.viewMode };
  });

await page.goto(BASE + '/', { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.__SEBRA_STORE__?.getState().sceneReady === true, null, { timeout: 20000 });
const s0 = await st();
check('boot reaches 100% after shader pre-warm', s0.boot === 100 && s0.ready);
check('canvas present', (await page.locator('canvas').count()) === 1);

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

// Audio after first click + store-driven lock()
await page.click('a[href="/systems"]');
await page.waitForFunction(() => window.__SEBRA_STORE__.getState().currentRoute === '/systems');
await page.waitForTimeout(1200);
const audioState = await page.evaluate(() => document.querySelector('[data-sebra-debug]')?.textContent ?? '');
check('audio context running after first click', /AUDIO\s+running/.test(audioState));
await page.getByRole('button', { name: /BLUEPRINT/ }).click();
await page.waitForTimeout(1600);
check('viewMode transition', (await st()).mode === 'blueprint');
await page.mouse.move(720, 450);
await page.getByRole('button', { name: /EDITORIAL/ }).hover();
await page.waitForTimeout(600);
await page.screenshot({ path: `${SHOTS}/systems-blueprint.png` });

const p0 = await dbg();
check('stage still mounted once at end', p0.stageMounts === 1);
check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));

// Mobile: no reticle, native cursor
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
await mobile.goto(BASE + '/systems', { waitUntil: 'networkidle' });
await mobile.waitForFunction(() => window.__SEBRA_STORE__?.getState().sceneReady === true, null, { timeout: 20000 });
const reticle = await mobile.evaluate(() => document.documentElement.classList.contains('has-reticle'));
check('mobile: custom cursor disabled', !reticle);
await mobile.screenshot({ path: `${SHOTS}/mobile-systems.png` });

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
