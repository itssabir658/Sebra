// Fails if src/webgl/utils/palette.ts drifts from the @theme tokens in globals.css.
import { readFileSync } from 'node:fs';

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

if (problems.length) {
  console.error('Palette drift:\n  ' + problems.join('\n  '));
  process.exit(1);
}
console.log(`palette ok (${Object.keys(cssTokens).length} tokens)`);
