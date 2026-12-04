/**
 * Project marks: the identity icon of each system (ADR-0010 of the governance repository, amended
 * twice on 2026-12-03). No React and no DOM, so the same functions run in the browser (`ProjectMark`), in a
 * system's build (its favicon, through `@solidvs/ui/project-mark`) and on the server.
 *
 * A system's icon is chosen by IT in the IT portal and stored in its manifest, `spec.icon` of
 * `catalog-info.yaml`: a glyph and a color. Nothing is assigned automatically. A system without a
 * valid icon shows the unassigned mark (an empty dashed frame on the faintest gray), the same for
 * every such system.
 */
// With its extension: this module is also loaded by Node at build time (`@solidvs/ui/project-mark`).
import { MARK_CANVAS, MARK_COLORS, MARK_GLYPHS, MARK_RADIUS, UNASSIGNED_MARK } from './library.js';

export type ProjectMarkGlyph = keyof typeof MARK_GLYPHS;
export type ProjectMarkColor = (typeof MARK_COLORS)[number]['name'];
/** The value of `spec.icon` in a system's manifest. */
export type ProjectMarkSpec = { glyph: ProjectMarkGlyph; color: ProjectMarkColor };

export const PROJECT_MARK_GLYPHS = Object.keys(MARK_GLYPHS) as ProjectMarkGlyph[];
export const PROJECT_MARK_COLORS = MARK_COLORS.map((color) => color.name) as ProjectMarkColor[];

/** Reads `spec.icon` as found in a manifest. Anything unknown or malformed gives `null`, never an exception. */
export function resolveProjectMark(declared?: unknown): ProjectMarkSpec | null {
  if (typeof declared !== 'object' || declared === null) return null;
  const { glyph, color } = declared as Record<string, unknown>;
  const knownGlyph = PROJECT_MARK_GLYPHS.find((name) => name === glyph);
  const knownColor = PROJECT_MARK_COLORS.find((name) => name === color);
  return knownGlyph && knownColor ? { glyph: knownGlyph, color: knownColor } : null;
}

/** The mark's SVG elements on the 24-unit canvas, tile first; `null` is the unassigned mark. */
export function renderProjectMarkBody(spec: ProjectMarkSpec | null): string {
  const color = spec ? MARK_COLORS.find((candidate) => candidate.name === spec.color)! : undefined;
  const inks = color
    ? { background: color.background, a: color.ink, b: color.secondaryInk }
    : { background: UNASSIGNED_MARK.background, a: UNASSIGNED_MARK.ink, b: UNASSIGNED_MARK.ink };
  const body = spec ? MARK_GLYPHS[spec.glyph] : UNASSIGNED_MARK.body;
  const tile = `<rect width="${MARK_CANVAS}" height="${MARK_CANVAS}" rx="${MARK_RADIUS}" fill="${inks.background}"/>`;
  return tile + body.replaceAll('{a}', inks.a).replaceAll('{b}', inks.b).replaceAll('{x}', inks.background);
}

const escapeXml = (text: string) =>
  text.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char]!);

/** A standalone SVG document: the favicon, static files, e-mail. */
export function renderProjectMarkSvg(spec: ProjectMarkSpec | null, options: { size?: number; title?: string } = {}): string {
  const size = options.size ?? MARK_CANVAS;
  const title = options.title ? `<title>${escapeXml(options.title)}</title>` : '';
  const role = options.title ? ' role="img"' : ' aria-hidden="true"';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${MARK_CANVAS} ${MARK_CANVAS}"${role}>` +
    `${title}${renderProjectMarkBody(spec)}</svg>`
  );
}
