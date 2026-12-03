/**
 * Regenerates `src/project-mark/library.ts` from the project icon library's `library.json`
 * (governance repository, `design-system/project-icons/library.json`, itself generated and validated
 * by `design-system/scripts/generate-project-icons.ts`). The library is the source of the drawings
 * and the colors; this package only carries them as data and renders them.
 *
 * Usage (Node.js 24, no dependencies), from `packages/ui`:
 *   node scripts/generate-project-marks.ts <path/to/library.json>           # write src/project-mark/library.ts
 *   node scripts/generate-project-marks.ts <path/to/library.json> --check   # fail when it is stale
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

type Color = { name: string; background: string; ink: string; secondaryInk: string };
type Library = {
  canvas: { viewBox: string; radius: number };
  glyphs: { name: string; body: string }[];
  colors: Color[];
  unassigned: { background: string; ink: string; body: string };
};

const [libraryPath] = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
const check = process.argv.includes('--check');
if (!libraryPath) throw new Error('Usage: node scripts/generate-project-marks.ts <library.json> [--check]');

const library = JSON.parse(readFileSync(libraryPath, 'utf8')) as Library;
if (library.canvas.viewBox !== '0 0 24 24') throw new Error(`Unexpected viewBox ${library.canvas.viewBox}`);

const HEX = /^#[0-9A-F]{6}$/;
function safeBody(name: string, body: string) {
  if (/<(script|image|foreignObject|use|style)|href|on[a-z]+=|url\(/i.test(body)) throw new Error(`${name}: unsafe markup`);
  const placeholders = body.match(/\{[^}]*\}/g) ?? [];
  if (placeholders.some((placeholder) => !['{a}', '{b}', '{x}'].includes(placeholder))) throw new Error(`${name}: unknown ink placeholder`);
  return body;
}
for (const color of library.colors) {
  if (![color.background, color.ink, color.secondaryInk].every((value) => HEX.test(value))) throw new Error(`${color.name}: not a hex color`);
}
if (![library.unassigned.background, library.unassigned.ink].every((value) => HEX.test(value))) throw new Error('unassigned: not a hex color');

const glyphLines = library.glyphs.map(({ name, body }) => {
  if (!/^[a-z][a-z0-9-]*$/.test(name)) throw new Error(`Unexpected glyph name ${name}`);
  return `  ${JSON.stringify(name)}: ${JSON.stringify(safeBody(name, body))},`;
});
const colorLines = library.colors.map(
  ({ name, background, ink, secondaryInk }) =>
    `  { name: '${name}', background: '${background}', ink: '${ink}', secondaryInk: '${secondaryInk}' },`,
);

const output = `/*
 * Project icon library (design-system/project-icons in the governance repository): glyph geometry on
 * the 24-unit canvas with ink placeholders {a}, {b} and {x}, the colors, and the unassigned mark.
 * Generated from its library.json by scripts/generate-project-marks.ts. Do not edit by hand.
 */
export const MARK_CANVAS = 24;
export const MARK_RADIUS = ${library.canvas.radius};

export const MARK_GLYPHS = {
${glyphLines.join('\n')}
} as const;

export const MARK_COLORS = [
${colorLines.join('\n')}
] as const;

export const UNASSIGNED_MARK = {
  background: '${library.unassigned.background}',
  ink: '${library.unassigned.ink}',
  body: ${JSON.stringify(safeBody('unassigned', library.unassigned.body))},
} as const;
`;

const target = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'project-mark', 'library.ts');
let current = '';
try {
  current = readFileSync(target, 'utf8');
} catch {}
if (check) {
  if (current !== output) {
    console.error('src/project-mark/library.ts is stale: run scripts/generate-project-marks.ts with the current library.json');
    process.exit(1);
  }
  console.log(`library.ts up to date: ${library.glyphs.length} glyphs, ${library.colors.length} colors.`);
} else {
  writeFileSync(target, output);
  console.log(`${current === output ? 'Already up to date' : 'Wrote'} src/project-mark/library.ts: ${library.glyphs.length} glyphs, ${library.colors.length} colors.`);
}
