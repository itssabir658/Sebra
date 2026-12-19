// Fails if src/webgl/utils/palette.ts drifts from the @theme tokens in globals.css, or if
// DOM code paints a fully opaque surface over the WebGL stage (CLAUDE.md §2.4).
import { readFileSync, readdirSync } from 'node:fs';

const css = readFileSync(new URL('../src/app/globals.css', import.meta.url), 'utf8');
const ts = readFileSync(new URL('../src/webgl/utils/palette.ts', import.meta.url), 'utf8');

const cssTokens = Object.fromEntries(
  [...css.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-f]{6});/gi)].map((m) => [m[1], m[2].toLowerCase()]),
);
const tsTokens = Object.fromEntries(
  [...ts.matchAll(/'?([a-z0-9-]+)'?:\s*'(#[0-9a-f]{6})'/gi)].map((m) => [m[1], m[2].toLowerCase()]),
);

const problems = [];
for (const [k, v] of Object.entries(cssTokens)) {
  if (tsTokens[k] !== v) problems.push(`${k}: css ${v} vs palette.ts ${tsTokens[k] ?? '(missing)'}`);
}
for (const k of Object.keys(tsTokens)) if (!(k in cssTokens)) problems.push(`${k}: only in palette.ts`);

// Surfaces above the stage use `bg-sheet` / `bg-plate*` (99.6% opaque), never the solid
// tokens. The one exception is <body>, which sits behind the stage.
const solidSurface = /\bbg-(?:obsidian|carbon(?:-[2-5])?)(?![\w/-])/;
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const url = new URL(e.name + (e.isDirectory() ? '/' : ''), dir);
    return e.isDirectory() ? walk(url) : /\.(tsx|ts|css)$/.test(e.name) ? [url] : [];
  });
const root = new URL('../src/', import.meta.url);
for (const file of walk(root)) {
  readFileSync(file, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      if (solidSurface.test(line) && !line.includes('<body')) {
        problems.push(`${file.pathname.slice(root.pathname.length - 4)}:${i + 1}: opaque surface over the stage (use bg-sheet or bg-plate)`);
      }
    });
}

if (problems.length) {
  console.error('Palette check failed:\n  ' + problems.join('\n  '));
  process.exit(1);
}
console.log(`palette ok (${Object.keys(cssTokens).length} tokens, no opaque surfaces over the stage)`);
