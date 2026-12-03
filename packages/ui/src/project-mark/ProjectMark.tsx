import { MARK_CANVAS } from './library';
import { renderProjectMarkBody, resolveProjectMark } from './model';
import './project-mark.css';

/** Same names and pixel sizes as `Avatar`, so a mark drops in wherever an avatar would. */
const SIZES = { xsmall: 16, small: 24, medium: 32, large: 40, xlarge: 96 } as const;
export type ProjectMarkSize = keyof typeof SIZES;

export type ProjectMarkProps = {
  /** `spec.icon` from the system's manifest, as read; missing or invalid values show the unassigned mark. */
  icon?: unknown;
  size?: ProjectMarkSize;
  /**
   * Accessible name. Leave empty when the system's name is already next to the mark (top navigation,
   * lists, page titles): the mark is then decorative and hidden from assistive technology.
   */
  label?: string;
};

/**
 * Identity mark of a system: a geometric glyph on one of the accent colors, or the unassigned mark.
 * Inline SVG built from the package's own data: no request, no `data:` URL, nothing for the CSP.
 */
export function ProjectMark({ icon, size = 'small', label }: ProjectMarkProps) {
  const spec = resolveProjectMark(icon);
  const pixels = SIZES[size];
  return (
    <svg
      className="ui-project-mark"
      width={pixels}
      height={pixels}
      viewBox={`0 0 ${MARK_CANVAS} ${MARK_CANVAS}`}
      focusable="false"
      data-project-mark={spec ? `${spec.glyph}/${spec.color}` : 'unassigned'}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      dangerouslySetInnerHTML={{ __html: renderProjectMarkBody(spec) }}
    />
  );
}
