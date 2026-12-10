import { useId, type ReactNode } from 'react';

import './card.css';

export type CardProps = {
  /** Heading of the card (an `h2` by default). */
  title?: ReactNode;
  headingLevel?: 2 | 3 | 4;
  /** Short text under the title. */
  description?: ReactNode;
  /** Small buttons at the end of the header (subtle or icon buttons). */
  actions?: ReactNode;
  /** Bottom of the card, separated by a line; a form puts its `FormFooter` here. */
  footer?: ReactNode;
  testId?: string;
  children?: ReactNode;
};

/**
 * A flat, bordered block of the page (default surface, not raised: raised is for cards that move,
 * such as a board's). Holds one subject: a form, a set of details, a list. Never a card inside a card.
 */
export function Card({ title, headingLevel = 2, description, actions, footer, testId, children }: CardProps) {
  const headingId = useId();
  const Heading = `h${headingLevel}` as 'h2';
  const hasHeader = title !== undefined || actions !== undefined;
  return (
    <section className="ui-card" aria-labelledby={title !== undefined ? headingId : undefined} data-testid={testId}>
      {hasHeader && (
        <div className="ui-card__header">
          <div className="ui-card__heading">
            {title !== undefined && (
              <Heading id={headingId} className="ui-card__title">
                {title}
              </Heading>
            )}
            {description !== undefined && <div className="ui-card__description">{description}</div>}
          </div>
          {actions !== undefined && <div className="ui-card__actions">{actions}</div>}
        </div>
      )}
      {children !== undefined && <div className="ui-card__body">{children}</div>}
      {footer !== undefined && <div className="ui-card__footer">{footer}</div>}
    </section>
  );
}
