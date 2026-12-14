import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';

import {
  ProgressCanceledIcon,
  ProgressDoneIcon,
  ProgressHalfIcon,
  ProgressNoneIcon,
  ProgressQuarterIcon,
  ProgressThreeQuartersIcon,
} from '../icons';
import { token } from '../token';
import { Tooltip } from '../tooltip/Tooltip';
import './status-badge.css';

/**
 * Stage of a work item, the same in every system: `todo` (1), `started` (2), `inprogress` (3),
 * `review` (4), `done` (5), and `canceled` for an item closed without being done. Each system writes
 * its own label; the stage gives the icon and the color.
 */
export type StatusStage = 'todo' | 'started' | 'inprogress' | 'review' | 'done' | 'canceled';

export const STATUS_STAGES: readonly StatusStage[] = ['todo', 'started', 'inprogress', 'review', 'done', 'canceled'];

const STAGE_ICON = {
  todo: ProgressNoneIcon,
  started: ProgressQuarterIcon,
  inprogress: ProgressHalfIcon,
  review: ProgressThreeQuartersIcon,
  done: ProgressDoneIcon,
  canceled: ProgressCanceledIcon,
} as const;

export type StatusBadgeProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
  stage: StatusStage;
  /** `default` is 24 px tall with a 16 px icon; `compact` is 20 px with a 12 px icon. */
  spacing?: 'default' | 'compact';
  /**
   * Shows only the icon, in the stage color, for dense lists. The label stays the accessible name
   * and appears in a tooltip, so it must be plain text.
   */
  isIconOnly?: boolean;
  /** Maximum width, in pixels or any CSS length; longer text is truncated with an ellipsis. */
  maxWidth?: number | string;
  testId?: string;
  /** The system's own label for the stage, such as "Em andamento". */
  children: ReactNode;
};

/** Status of a work item: the stage icon and the system's label on the pastel color of the stage. */
export function StatusBadge({
  stage,
  spacing = 'default',
  isIconOnly = false,
  maxWidth = 200,
  testId,
  className,
  style,
  children,
  ...rest
}: StatusBadgeProps) {
  const Icon = STAGE_ICON[stage];
  const iconSize = spacing === 'compact' ? 'small' : 'medium';
  const iconColor = token(`icon.stage.${stage}`);
  const classes = ['ui-status-badge', `ui-status-badge--${stage}`, className].filter(Boolean).join(' ');

  if (isIconOnly) {
    const label = typeof children === 'string' || typeof children === 'number' ? String(children) : '';
    return (
      <Tooltip content={children}>
        <span
          className={[classes, 'ui-status-badge--icon-only'].join(' ')}
          data-spacing={spacing}
          data-testid={testId}
          style={style}
          {...rest}
        >
          <Icon label={label} size={iconSize} color={iconColor} />
        </span>
      </Tooltip>
    );
  }

  const max = typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth;
  return (
    <span
      className={classes}
      data-spacing={spacing}
      data-testid={testId}
      style={{ '--ui-status-badge-max-width': max, ...style } as CSSProperties}
      {...rest}
    >
      <Icon label="" size={iconSize} color={iconColor} />
      <span className="ui-status-badge__text">{children}</span>
    </span>
  );
}
