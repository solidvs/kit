import type { CSSProperties } from 'react';

import './icon.css';

export type StatusAppearance = 'information' | 'success' | 'warning' | 'error' | 'discovery';

/*
 * Status glyphs of messages and validation, drawn on the 16-unit grid of the platform icons: a
 * filled shape with a mark cut in the surface color, so the mark reads on any background.
 */
const SHAPES: Record<StatusAppearance, string> = {
  information:
    '<circle cx="8" cy="8" r="7" fill="currentColor"/><path d="M8 7.25V11.25" stroke="var(--ui-status-mark)" stroke-width="1.5" stroke-linecap="round"/><circle cx="8" cy="4.75" r="1" fill="var(--ui-status-mark)"/>',
  success:
    '<circle cx="8" cy="8" r="7" fill="currentColor"/><path d="M4.75 8.25L7 10.5L11.25 5.75" fill="none" stroke="var(--ui-status-mark)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  warning:
    '<path d="M6.7 1.95C7.28 0.95 8.72 0.95 9.3 1.95L15.05 11.9C15.63 12.9 14.91 14.15 13.75 14.15H2.25C1.09 14.15 0.37 12.9 0.95 11.9L6.7 1.95Z" fill="currentColor"/><path d="M8 5.5V9" stroke="var(--ui-status-mark)" stroke-width="1.5" stroke-linecap="round"/><circle cx="8" cy="11.4" r="1" fill="var(--ui-status-mark)"/>',
  error:
    '<path d="M5.1 1H10.9L15 5.1V10.9L10.9 15H5.1L1 10.9V5.1L5.1 1Z" fill="currentColor"/><path d="M8 4.5V8.5" stroke="var(--ui-status-mark)" stroke-width="1.5" stroke-linecap="round"/><circle cx="8" cy="11" r="1" fill="var(--ui-status-mark)"/>',
  discovery:
    '<circle cx="8" cy="8" r="7" fill="currentColor"/><path d="M6.25 6.25C6.25 5.25 7 4.5 8 4.5C9 4.5 9.75 5.25 9.75 6.1C9.75 7.4 8 7.5 8 8.9" fill="none" stroke="var(--ui-status-mark)" stroke-width="1.5" stroke-linecap="round"/><circle cx="8" cy="11.4" r="1" fill="var(--ui-status-mark)"/>',
};

const COLORS: Record<StatusAppearance, string> = {
  information: 'var(--ui-icon-info)',
  success: 'var(--ui-icon-success)',
  warning: 'var(--ui-icon-warning)',
  error: 'var(--ui-icon-danger)',
  discovery: 'var(--ui-icon-discovery)',
};

/** The icon of a status: decorative unless `label` is given. */
export function StatusIcon({ appearance, label = '', size = 16 }: { appearance: StatusAppearance; label?: string; size?: number }) {
  const style = { color: COLORS[appearance], '--ui-icon-size': `${size}px`, '--ui-status-mark': 'var(--ui-surface)' } as CSSProperties;
  return (
    <span className="ui-icon" style={style} {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}>
      <svg viewBox="0 0 16 16" role="presentation" focusable="false" dangerouslySetInnerHTML={{ __html: SHAPES[appearance] }} />
    </span>
  );
}
