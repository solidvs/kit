import type { ComponentType, ReactNode } from 'react';

import type { IconProps } from '../icons/Icon';
import './empty-state.css';

export type EmptyStateProps = {
  /** What is empty, or why: "Nenhuma nota encontrada". The only part that is required. */
  header: string;
  /** What the person can do about it. */
  description?: ReactNode;
  /** A platform icon in a soft circle above the header (the kit has no illustrations). */
  icon?: ComponentType<IconProps>;
  /** One primary action, and at most one secondary. */
  primaryAction?: ReactNode;
  secondaryAction?: ReactNode;
  /** `narrow` (304 px) inside a panel or a table, `wide` (464 px) for a page. */
  width?: 'narrow' | 'wide';
  /** Heading level of the header, to keep the page's outline. */
  headingLevel?: 2 | 3 | 4;
  testId?: string;
};

/** Shown where a list, a table or a page has nothing to show; centered, short, with one way forward. */
export function EmptyState({ header, description, icon: Icon, primaryAction, secondaryAction, width = 'wide', headingLevel = 2, testId }: EmptyStateProps) {
  const Heading = `h${headingLevel}` as 'h2';
  return (
    <div className={`ui-empty-state ui-empty-state--${width}`} data-testid={testId}>
      {Icon && (
        <span className="ui-empty-state__icon">
          <Icon label="" size="medium" />
        </span>
      )}
      <Heading className="ui-empty-state__header">{header}</Heading>
      {description !== undefined && <div className="ui-empty-state__description">{description}</div>}
      {(primaryAction !== undefined || secondaryAction !== undefined) && (
        <div className="ui-empty-state__actions">
          {primaryAction}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}
