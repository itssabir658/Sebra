// Checkpoints for the whole site (CLAUDE.md §5). Run against a build made with NEXT_PUBLIC_SEBRA_DEBUG=1:
//   NEXT_PUBLIC_SEBRA_DEBUG=1 npm run build && npm start -- -p 3100 &
//   BASE_URL=http://localhost:3100 npm run checkpoint
// Optional: CHROME_PATH=/path/to/chrome (e.g. Edge on Windows), SHOTS_DIR=./checkpoint
//
// The intake dispatch is only exercised against localhost, where missing keys make it a
// dry run. Set CHECKPOINT_INTAKE=1 to run it against another origin (it sends a real
// brief there if delivery is configured).
import { createRequire } from 'node:module';
// Plain require so a global Playwright install (NODE_PATH) works too; not a project dependency.
const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE_URL ?? 'http://localhost:3100';
const SHOTS = process.env.SHOTS_DIR ?? 'checkpoint';
const LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(BASE);
const RUN_INTAKE = LOCAL || process.env.CHECKPOINT_INTAKE === '1';
mkdirSync(SHOTS, { recursive: true });

const SHEETS = ['/', '/ai-consultancy', '/ai-engineering', '/about', '/contact'];

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
};

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'],
});

const waitBoot = (p) =>
  p.waitForFunction(() => window.__SEBRA_STORE__?.getState().bootComplete === true, null, { timeout: 20000 });
const waitRoute = (p, route, timeout = 6000) =>
  p.waitForFunction((r) => window.__SEBRA_STORE__.getState().currentRoute === r, route, { timeout });
const overflow = (p) =>
  p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
/** Native jump, which Lenis follows. */
const jump = (p, y) => p.evaluate((top) => window.scrollTo(0, top), y);
const headerLink = (href) => `[data-site-header] a[href="${href}"]`;

// ---------------------------------------------------------------- Desktop, first load
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()} @ ${m.location().url}`));

const dbg = () => page.evaluate(() => ({ ...window.__SEBRA__ }));
const st = () =>
  page.evaluate(() => {
    const s = window.__SEBRA_STORE__.getState();
    return { route: s.currentRoute, ready: s.sceneReady, boot: s.bootProgress, sp: s.scrollProgress, cx: s.cursorPosition.x, mode: s.viewMode, booted: s.bootComplete, diving: s.diving, windows: s.stageWindows };
  });

const t0 = Date.now();
await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
check('preloader visible on first paint', await page.locator('[data-sebra-preloader]').isVisible());
// Solid while it covers the view, a sheet once it moves (§2.4). A solid colour computes to rgb().
const coverBg = await page.locator('[data-sebra-preloader]').evaluate((el) => getComputedStyle(el).backgroundColor);
check('preloader is solid while it covers the page', /^rgb\(/.test(coverBg), coverBg);
check('headline is in the server HTML', (await page.locator('h1').first().textContent()).trim().length > 0);
await waitBoot(page);
const bootMs = Date.now() - t0;
const s0 = await st();
check('boot reaches 100% after shader pre-warm', s0.boot === 100 && s0.ready);
check('boot sequence lasts at least 1.2s and holds the page no longer than ~2.2s', bootMs >= 1200 && bootMs < 2700, `${bootMs} ms`);
await page.waitForTimeout(300);
const wipe = await page
  .locator('[data-sebra-preloader]')
  .evaluate((el) => ({ wiping: el.hasAttribute('data-wiping'), bg: getComputedStyle(el).backgroundColor }))
  .catch(() => null);
check('preloader is a sheet while it wipes', !!wipe && wipe.wiping && !/^rgb\(/.test(wipe.bg), JSON.stringify(wipe));
await page.waitForTimeout(1900);
check('preloader dismissed', (await page.locator('[data-sebra-preloader]').count()) === 0);
const clip = await page.locator('[data-wordmark]').evaluate((el) => getComputedStyle(el).clipPath);
check('wordmark mask fully revealed', /inset\(0(px|%)?( 0(px|%)?)*\)|none/.test(clip), clip);
const heroLine = await page.locator('h1 .line > span').first().evaluate((el) => getComputedStyle(el).transform);
check('hero headline has risen out of its mask', heroLine === 'none' || /matrix\(1, 0, 0, 1, 0, 0\)/.test(heroLine), heroLine);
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
check('header turns solid once the page has scrolled', await page.locator('[data-site-header]').evaluate((el) => el.hasAttribute('data-solid')));
await page.screenshot({ path: `${SHOTS}/home-scrolled.png` });

// The canvas stops drawing while only panels are on screen (§2.4), and resumes at a stage window.
const midPanel = await page.evaluate(() => {
  const el = document.querySelector('#disciplines');
  return el.getBoundingClientRect().top + window.scrollY + 200;
});
await jump(page, midPanel);
await page.waitForTimeout(900);
const f1 = (await dbg()).frames;
await page.waitForTimeout(600);
const f2 = (await dbg()).frames;
check('canvas paused while no stage window is in reach', f2 === f1 && (await st()).windows === 0, `frames ${f1}→${f2}, windows ${(await st()).windows}`);
await jump(page, 0);
await page.waitForTimeout(500);
const f3 = (await dbg()).frames;
await page.waitForTimeout(400);
const f4 = (await dbg()).frames;
check('canvas resumes at the hero', f4 > f3 + 5, `frames ${f3}→${f4}`);
await page.screenshot({ path: `${SHOTS}/home.png` });

// Chapter index: an in-page link lands its chapter's top rule under the header's rule and moves focus to it
await page.locator('nav[aria-label="On this page"] a[href="#pipeline"]').first().click();
await page.waitForTimeout(1800);
const landed = await page.evaluate(() => {
  const el = document.querySelector('#pipeline');
  const header = document.querySelector('[data-site-header]');
  return {
    top: Math.round(el.getBoundingClientRect().top),
    header: Math.round(header.getBoundingClientRect().bottom),
    focus: document.activeElement === el,
    hash: location.hash,
  };
});
check('chapter link lands its chapter under the header', Math.abs(landed.top - (landed.header - 1)) <= 1 && landed.focus && landed.hash === '#pipeline', JSON.stringify(landed));
await jump(page, 0);
await page.waitForTimeout(400);

// Persistent canvas across routes
for (let i = 0; i < 3; i++) {
  await page.click(headerLink('/systems'));
  await waitRoute(page, '/systems');
  await page.waitForTimeout(400);
  await page.click(headerLink('/'));
  await waitRoute(page, '/');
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
await page.screenshot({ path: `${SHOTS}/home-schematic.png` });

// ENTER SYSTEMS dive (from the systems chapter at the foot of the home page)
await page.locator('a', { hasText: 'ENTER SYSTEMS' }).first().scrollIntoViewIfNeeded();
await page.waitForTimeout(900);
await page.screenshot({ path: `${SHOTS}/home-systems.png` });
await page.locator('a', { hasText: 'ENTER SYSTEMS' }).first().click();
await page.waitForTimeout(500);
const mid = await st();
check('dive started (diving=true, still on /)', mid.diving && mid.route === '/');
await page.screenshot({ path: `${SHOTS}/dive-mid.png` });
await waitRoute(page, '/systems');
await page.waitForTimeout(1800);
const end = await st();
check('dive lands on /systems and clears', end.route === '/systems' && !end.diving);
const mainOpacity = await page.locator('main').evaluate((el) => getComputedStyle(el).opacity);
check('DOM faded back in after dive', mainOpacity === '1', `opacity=${mainOpacity}`);
check('no shader programs compiled after boot', (await dbg()).programs === programsAtBoot, `${programsAtBoot} → ${(await dbg()).programs}`);
await page.click(headerLink('/'));
await waitRoute(page, '/');

// Audio after first click + store-driven lock()
await page.click(headerLink('/systems'));
await waitRoute(page, '/systems');
await page.waitForTimeout(1200);
const audioState = await page.evaluate(() => document.querySelector('[data-sebra-debug]')?.textContent ?? '');
check('audio context running after first click', /AUDIO\s+running/.test(audioState));

// ---------------------------------------------------------------- /systems runway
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
check(
  '/systems: one h1',
  (await page.evaluate(() => [...document.querySelectorAll('main h1')].filter((el) => el.getClientRects().length > 0).length)) === 1,
);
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
await page.screenshot({ path: `${SHOTS}/systems-editorial.png` });

// Blueprint tilt
await page.getByRole('button', { name: /BLUEPRINT MODE/ }).click();
await page.waitForTimeout(1800);
check('viewMode transition to blueprint', (await st()).mode === 'blueprint');
check('header is solid over the tilted runway', await page.locator('[data-site-header]').evaluate((el) => el.hasAttribute('data-solid')));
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

// ---------------------------------------------------------------- Editorial sheets
for (const route of SHEETS) {
  if (route !== '/') {
    await page.click(headerLink(route === '/contact' ? '/contact?intent=consultation' : route));
    await waitRoute(page, route);
  } else {
    await page.click(headerLink('/'));
    await waitRoute(page, '/');
  }
  await page.waitForTimeout(700);
  const info = await page.evaluate(() => {
    const visible = (el) => el.getClientRects().length > 0;
    const h1 = [...document.querySelectorAll('main h1')].filter(visible);
    const ids = [...document.querySelectorAll('main [id]')].filter(visible).map((el) => el.id);
    return { h1: h1.length, title: document.title, top: window.scrollY, dupes: ids.filter((id, i) => ids.indexOf(id) !== i) };
  });
  check(`${route}: one h1, starts at the top, no duplicate ids`, info.h1 === 1 && info.top === 0 && info.dupes.length === 0, JSON.stringify(info));
  check(`${route}: no horizontal overflow at 1440`, (await overflow(page)) <= 0);
  await page.screenshot({ path: `${SHOTS}/sheet${route === '/' ? '-home' : route.replaceAll('/', '-')}.png` });
}

// The boot sequence plays once per tab: a reload goes straight to the page.
await page.goto(BASE + '/ai-consultancy', { waitUntil: 'domcontentloaded' });
check('second load in the tab skips the boot sequence', !(await page.locator('[data-sebra-preloader]').isVisible()) && (await page.evaluate(() => document.documentElement.classList.contains('booted'))));
await waitBoot(page);

// Figures respond: opportunity map and request trace
await page.locator('#map figure').scrollIntoViewIfNeeded();
await page.waitForTimeout(600);
const mapBefore = await page.locator('#map figure h3').textContent();
await page.locator('#map figure button[aria-pressed]').nth(4).click();
await page.waitForTimeout(300);
const mapAfter = await page.locator('#map figure h3').textContent();
check('opportunity map: selecting a mark changes the reading', mapBefore !== mapAfter, `${mapBefore} → ${mapAfter}`);
// A row of the ledger opens and closes natively
const row = page.locator('#advise details').nth(2);
await row.locator('summary').scrollIntoViewIfNeeded();
await row.locator('summary').click();
await page.waitForTimeout(500);
check('ledger row opens', await row.evaluate((el) => el.open));

// ---------------------------------------------------------------- Intake (§4.4)
const api = async (body, raw = false) => {
  // A Buffer goes out byte for byte (Playwright re-encodes a string sent as JSON).
  const res = await page.request.post(BASE + '/api/intake', raw ? { data: Buffer.from(body), headers: { 'Content-Type': 'application/json' } } : { data: body });
  return { status: res.status(), json: await res.json().catch(() => null) };
};
const badFields = await api({ friction: [], need: 'nope', name: '', email: 'x', context: '' });
check('intake API rejects an invalid brief with field errors (422)', badFields.status === 422 && !!badFields.json?.fields, JSON.stringify(badFields));
const badJson = await api('{not json', true);
check('intake API rejects malformed JSON (400)', badJson.status === 400, `${badJson.status}`);
const tooBig = await api({ context: 'x'.repeat(20000) });
check('intake API rejects an oversized body (413)', tooBig.status === 413, `${tooBig.status}`);
const bot = await api({ friction: ['time'], need: 'strategy', domains: [], name: 'Bot', email: 'bot@example.com', company: '', context: 'spam', website: 'http://spam.example' });
check('intake API refuses a filled honeypot (422)', bot.status === 422 && bot.json?.ok !== true, JSON.stringify(bot));

await page.click(headerLink('/contact?intent=consultation'));
await waitRoute(page, '/contact');
const terminal = page.locator('[data-intake]');
await terminal.scrollIntoViewIfNeeded();
await terminal.getByRole('button', { name: 'CONTINUE' }).click();
check('intake: step 1 will not advance without a friction vector', (await terminal.locator('[role="alert"]').textContent()).trim().length > 0);
await terminal.getByText('TIME', { exact: true }).click();
await terminal.getByText('MANUAL ENERGY', { exact: true }).click();
await terminal.getByRole('button', { name: 'CONTINUE' }).click();
await page.waitForTimeout(200);
await terminal.getByText('Strategy, then build', { exact: true }).click();
await terminal.getByRole('button', { name: 'CONTINUE' }).click();
await page.waitForTimeout(200);
await terminal.getByRole('button', { name: 'DISPATCH' }).click();
check('intake: step 3 names the missing fields', (await terminal.locator('[aria-invalid="true"]').count()) === 3);
if (RUN_INTAKE) {
  await terminal.locator('input[name="name"]').fill('Checkpoint Test');
  await terminal.locator('input[name="email"]').fill('checkpoint@example.com');
  await terminal.locator('textarea[name="context"]').fill('Automated checkpoint brief. Safe to ignore.');
  const [response] = await Promise.all([
    page.waitForResponse((r) => r.url().endsWith('/api/intake') && r.request().method() === 'POST'),
    terminal.getByRole('button', { name: 'DISPATCH' }).click(),
  ]);
  const sent = await response.json().catch(() => null);
  await terminal.locator('[data-intake-done]').waitFor({ timeout: 8000 });
  const said = (await terminal.locator('[data-intake-done] [role="status"]').textContent()).trim();
  const honest = sent?.mode === 'dry-run' ? /Test mode/.test(said) : /checkpoint@example\.com/.test(said);
  check('intake: dispatch verified end to end, and the confirmation says what the server did', response.status() === 200 && sent?.ok === true && honest, `mode=${sent?.mode}`);
  await page.screenshot({ path: `${SHOTS}/contact-sent.png` });
} else {
  console.log('SKIP  intake dispatch (not localhost; set CHECKPOINT_INTAKE=1 to send a real brief)');
}

const p0 = await dbg();
check('stage still mounted once at end', p0.stageMounts === 1);
check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
await context.close();

// ---------------------------------------------------------------- Mobile
const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
const mobile = await mobileContext.newPage();
const mErrors = [];
mobile.on('pageerror', (e) => mErrors.push(e.message));
await mobile.goto(BASE + '/', { waitUntil: 'networkidle' });
await waitBoot(mobile);
await mobile.waitForTimeout(1800);
const reticle = await mobile.evaluate(() => document.documentElement.classList.contains('has-reticle'));
check('mobile: custom cursor disabled', !reticle);
for (const route of SHEETS) {
  if (route !== '/') {
    await mobile.goto(BASE + route, { waitUntil: 'domcontentloaded' });
    await waitBoot(mobile);
    await mobile.waitForTimeout(500);
  }
  check(`mobile ${route}: no horizontal overflow at 390`, (await overflow(mobile)) <= 0);
}
await mobile.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
await waitBoot(mobile);
await mobile.waitForTimeout(400);
// Menu: opens as a dialog, traps focus, Escape closes and returns focus
const menuButton = mobile.locator('[data-menu-button]');
await menuButton.click();
await mobile.waitForTimeout(1100);
const menu = mobile.locator('#site-menu');
check('mobile: menu opens with all six sheets', (await menu.isVisible()) && (await menu.locator('nav a').count()) === 6 && (await menuButton.getAttribute('aria-expanded')) === 'true');
await mobile.screenshot({ path: `${SHOTS}/mobile-menu.png` });
// Tab walks the header's controls and the menu's, then comes round again; Shift+Tab goes back.
const inMenu = () => mobile.evaluate(() => !!document.activeElement.closest('#site-menu, [data-site-header]'));
const focusKey = () => mobile.evaluate(() => (document.activeElement.textContent || document.activeElement.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim());
const startAt = await focusKey();
const seen = [];
let escaped = false;
for (let i = 0; i < 24; i++) {
  await mobile.keyboard.press('Tab');
  if (!(await inMenu())) escaped = true;
  const key = await focusKey();
  if (key === startAt) break;
  seen.push(key);
}
check('mobile: Tab cycles through the menu and header and never leaves them', !escaped && seen.length >= 8 && seen.length < 24 && (await focusKey()) === startAt, `${seen.length + 1} stops`);
await mobile.keyboard.press('Shift+Tab');
check('mobile: Shift+Tab steps back inside the menu', (await inMenu()) && (await focusKey()) === seen[seen.length - 1]);
check('mobile: the page behind the open menu is inert', await mobile.evaluate(() => document.querySelector('main').inert === true));
// The menu is a sheet (§2.4): the page must not be drawn behind it, or its text ghosts through.
const pageOpacity = () => mobile.evaluate(() => getComputedStyle(document.querySelector('main')).opacity);
check('mobile: the page is not drawn behind the open menu', (await pageOpacity()) === '0');
await mobile.keyboard.press('Escape');
await mobile.waitForTimeout(700);
check('mobile: Escape closes the menu', (await menuButton.getAttribute('aria-expanded')) === 'false' && !(await menu.isVisible()));
check('mobile: the page is drawn again once the menu closes', (await pageOpacity()) === '1');
await menuButton.click();
await mobile.waitForTimeout(900);
await menu.locator('nav a[href="/ai-engineering"]').click();
await waitRoute(mobile, '/ai-engineering');
await mobile.waitForTimeout(700);
check('mobile: a menu link navigates and closes the menu', !(await menu.isVisible()));
// Chapter bar: sticks under the header, names the chapter, opens the page index
await jump(mobile, await mobile.evaluate(() => document.querySelector('#architecture').getBoundingClientRect().top + window.scrollY + 300));
await mobile.waitForTimeout(900);
const barState = await mobile.evaluate(() => {
  const bar = [...document.querySelectorAll('[data-chapter-bar]')].find((b) => b.getClientRects().length);
  return { top: Math.round(bar.getBoundingClientRect().top), text: bar.querySelector('p').textContent.replace(/\s+/g, ' ').trim() };
});
check('mobile: chapter bar sticks under the header and names the chapter', barState.top === 56 && /02 \/ 05/.test(barState.text), JSON.stringify(barState));
await mobile.screenshot({ path: `${SHOTS}/mobile-chapter.png` });
// Systems on touch: no tilt
await mobile.goto(BASE + '/systems', { waitUntil: 'domcontentloaded' });
await waitBoot(mobile);
await mobile.getByRole('button', { name: /READ INDEX/ }).click();
await mobile.waitForTimeout(800);
check('mobile: blueprint toggle hidden', (await mobile.getByRole('button', { name: /BLUEPRINT MODE/ }).count()) === 0);
check('mobile /systems: no horizontal overflow at 390', (await overflow(mobile)) <= 0);
await mobile.screenshot({ path: `${SHOTS}/mobile-systems.png` });
check('mobile: no page errors', mErrors.length === 0, mErrors.join(' | '));
await mobileContext.close();

// ---------------------------------------------------------------- Reduced motion
const rmContext = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
const rm = await rmContext.newPage();
const rmErrors = [];
rm.on('pageerror', (e) => rmErrors.push(e.message));
await rm.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
await waitBoot(rm);
await rm.waitForTimeout(300);
check('reduced motion: preloader cut instantly', (await rm.locator('[data-sebra-preloader]').count()) === 0);
const hidden = await rm.evaluate(() => {
  window.scrollTo(0, document.documentElement.scrollHeight);
  return [...document.querySelectorAll('main [data-reveal]')].filter((el) => {
    const cs = getComputedStyle(el);
    const inner = el.querySelector('.line > span');
    return cs.opacity === '0' || cs.transform !== 'none' || (inner && getComputedStyle(inner).transform !== 'none');
  }).length;
});
check('reduced motion: nothing waits on a scroll reveal', hidden === 0, `${hidden} hidden`);
await rm.evaluate(() => window.scrollTo(0, 0));
await rm.locator('a', { hasText: 'ENTER SYSTEMS' }).first().click();
await rm.waitForFunction(() => window.__SEBRA_STORE__.getState().currentRoute === '/systems', null, { timeout: 3000 });
check('reduced motion: ENTER SYSTEMS navigates without a dive', !(await rm.evaluate(() => window.__SEBRA_STORE__.getState().diving)));
check('reduced motion: no page errors', rmErrors.length === 0, rmErrors.join(' | '));
await rmContext.close();

// ---------------------------------------------------------------- Stage visibility (§2.4)
// Nothing above the stage may stop the browser drawing it. Swap the canvas for a WebGL
// test pattern (a different color on every row), hide all ink, then walk each stage
// window through the viewport: every see-through pixel has to show its own row.
const installPattern = () => {
  const root = document.querySelector('[data-stage-root]');
  root.querySelector('canvas').style.visibility = 'hidden';
  const c = document.createElement('canvas');
  c.width = innerWidth;
  c.height = innerHeight;
  c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  root.appendChild(c);
  const gl = c.getContext('webgl', { alpha: false, antialias: false });
  gl.enable(gl.SCISSOR_TEST);
  for (let y = 0; y < c.height; y++) {
    gl.scissor(0, c.height - 1 - y, c.width, 1);
    gl.clearColor(200 / 255, (40 + (y % 200)) / 255, (40 + 30 * Math.floor(y / 200)) / 255, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }
  const ink = document.createElement('style');
  ink.textContent =
    'body *, body *::before, body *::after { color: transparent !important; border-color: transparent !important; text-decoration-color: transparent !important; outline-color: transparent !important; } svg * { stroke: transparent !important; fill: transparent !important; }';
  document.head.appendChild(ink);
};
const windowStops = () => {
  const H = innerHeight;
  const max = document.documentElement.scrollHeight - H;
  const stops = new Set();
  for (const el of document.querySelectorAll('[data-stage-window]')) {
    const r = el.getBoundingClientRect();
    if (r.height <= 0) continue; // a route hidden by <Activity>
    for (let y = r.top + scrollY - H; y <= r.bottom + scrollY; y += H * 0.45) stops.add(Math.max(0, Math.min(max, Math.round(y))));
  }
  return [...stops].sort((a, b) => a - b);
};
const readPattern = async (png) => {
  const img = new Image();
  img.src = 'data:image/png;base64,' + png;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  const W = img.width;
  const H = img.height;
  const px = g.getImageData(0, 0, W, H).data;
  // Anything that paints a background covers the stage on purpose; leave those pixels out.
  const stage = document.querySelector('[data-stage-root]');
  const boxes = [];
  for (const el of document.querySelectorAll('body *')) {
    if (stage.contains(el)) continue;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    if (cs.backgroundImage === 'none' && /^(rgba\(.*, 0\)|transparent)$/.test(cs.backgroundColor)) continue;
    for (const r of el.getClientRects()) if (r.bottom > 0 && r.top < H && r.width > 0 && r.height > 0) boxes.push(r);
  }
  const windows = [...document.querySelectorAll('[data-stage-window]')].map((el) => el.getBoundingClientRect()).filter((r) => r.height > 0);
  let seen = 0;
  let wrong = 0;
  let first = -1;
  let last = -1;
  for (const w of windows) {
    for (let y = Math.max(1, Math.ceil(w.top) + 1); y < Math.min(H, Math.floor(w.bottom) - 1); y += 2) {
      for (let x = 8; x < W; x += 16) {
        if (boxes.some((b) => x >= b.left - 1 && x < b.right + 1 && y >= b.top - 1 && y < b.bottom + 1)) continue;
        const i = (y * W + x) * 4;
        seen++;
        if (Math.abs(px[i] - 200) > 3 || Math.abs(px[i + 1] - (40 + (y % 200))) > 3 || Math.abs(px[i + 2] - (40 + 30 * Math.floor(y / 200))) > 3) {
          wrong++;
          if (first < 0) first = y;
          last = y;
        }
      }
    }
  }
  return { seen, wrong, rows: wrong ? `${first}..${last}` : '' };
};
for (const [label, options] of [
  ['1440', { viewport: { width: 1440, height: 900 } }],
  ['390', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }],
]) {
  const stageContext = await browser.newContext(options);
  const sp = await stageContext.newPage();
  await sp.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await waitBoot(sp);
  await sp.waitForTimeout(1200);
  const stops = await sp.evaluate(windowStops);
  await sp.evaluate(installPattern);
  let seen = 0;
  let wrong = 0;
  const at = [];
  for (const y of stops) {
    await jump(sp, y);
    await sp.waitForTimeout(650); // the header's solid transition settles
    const r = await sp.evaluate(readPattern, (await sp.screenshot({ type: 'png' })).toString('base64'));
    seen += r.seen;
    wrong += r.wrong;
    if (r.wrong) at.push(`y=${y} rows ${r.rows}`);
  }
  check(
    `stage shows through every stage window as it scrolls (${label})`,
    stops.length > 5 && seen > 20000 && wrong === 0,
    `${stops.length} positions, ${seen} see-through samples, ${wrong} wrong${at.length ? ': ' + at.slice(0, 3).join('; ') : ''}`,
  );
  await stageContext.close();
}

// ---------------------------------------------------------------- Without JavaScript
const noJsContext = await browser.newContext({ viewport: { width: 1280, height: 800 }, javaScriptEnabled: false });
const noJs = await noJsContext.newPage();
await noJs.goto(BASE + '/ai-engineering', { waitUntil: 'load' });
const plain = await noJs.evaluate(() => {
  const h1 = document.querySelector('main h1');
  const h2 = document.querySelector('main h2');
  const pre = document.querySelector('[data-sebra-preloader]');
  const seen = (el) => !!el && getComputedStyle(el).opacity !== '0' && el.getClientRects().length > 0;
  return { h1: seen(h1), h2: seen(h2), preloader: pre ? getComputedStyle(pre).display : 'absent', links: document.querySelectorAll('main a[href]').length };
});
check('no JS: content is readable and nothing covers it', plain.h1 && plain.h2 && (plain.preloader === 'none' || plain.preloader === 'absent') && plain.links > 3, JSON.stringify(plain));
await noJsContext.close();

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
