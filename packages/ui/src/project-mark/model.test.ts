import { describe, expect, it } from 'vitest';

import { PROJECT_MARK_COLORS, PROJECT_MARK_GLYPHS, renderProjectMarkBody, renderProjectMarkSvg, resolveProjectMark } from './model';

describe('project marks', () => {
  it('reads a declared icon and refuses anything else', () => {
    expect(resolveProjectMark({ glyph: 'clasp', color: 'green' })).toEqual({ glyph: 'clasp', color: 'green' });
    expect(resolveProjectMark({ glyph: 'clasp', color: 'black' })).toBeNull();
    expect(resolveProjectMark({ glyph: 'unknown', color: 'green' })).toBeNull();
    expect(resolveProjectMark('clasp/green')).toBeNull();
    expect(resolveProjectMark(undefined)).toBeNull();
    expect(resolveProjectMark(null)).toBeNull();
  });

  it('fills every ink of every glyph and color', () => {
    for (const glyph of PROJECT_MARK_GLYPHS) {
      for (const color of PROJECT_MARK_COLORS) expect(renderProjectMarkBody({ glyph, color })).not.toMatch(/\{[abx]\}/);
    }
    expect(PROJECT_MARK_GLYPHS).toContain('clasp');
  });

  it('has the sphere in gray, the IT portal mark (amendment 2)', () => {
    const body = renderProjectMarkBody({ glyph: 'sphere', color: 'gray' });
    expect(body).toMatch(/^<rect width="24" height="24" rx="6" fill="#DDDEE1"\/>/);
    expect(body).toContain('fill="#6B6E76"');
  });

  it('draws the unassigned mark, an empty dashed frame, lighter than any mark of the palette', () => {
    const body = renderProjectMarkBody(null);
    expect(body).toMatch(/^<rect width="24" height="24" rx="6" fill="#F0F1F2"\/>/);
    expect(body).toContain('fill="#7D818A"');
    expect(body).not.toContain('stroke');
  });

  it('renders a standalone document with an escaped title', () => {
    const svg = renderProjectMarkSvg({ glyph: 'clasp', color: 'green' }, { size: 32, title: 'A & "B"' });
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" width="32" height="32" viewBox="0 0 24 24" role="img">/);
    expect(svg).toContain('<title>A &amp; &quot;B&quot;</title>');
    expect(renderProjectMarkSvg(null)).toContain('aria-hidden="true"');
  });
});
