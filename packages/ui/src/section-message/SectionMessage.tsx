import type { ReactNode } from 'react';

import { StatusIcon, type StatusAppearance } from '../icons/StatusIcon';
import './section-message.css';

export type SectionMessageAppearance = StatusAppearance;

export type SectionMessageAction = { label: string; onClick?: () => void; href?: string };

export type SectionMessageProps = {
  appearance?: SectionMessageAppearance;
  /** States the issue in a few words. */
  title?: ReactNode;
  /** What happened and how to go on. */
  children?: ReactNode;
  /** Links that resolve the message, named by where they go or what they do. */
  actions?: SectionMessageAction[];
  testId?: string;
};

const NAMES: Record<SectionMessageAppearance, string> = {
  information: 'Informação',
  success: 'Sucesso',
  warning: 'Atenção',
  error: 'Erro',
  discovery: 'Novidade',
};

/**
 * A message about this part of the screen: it stays until the situation changes. Errors are
 * announced at once (`role="alert"`), successes politely (`role="status"`).
 */
export function SectionMessage({ appearance = 'information', title, children, actions, testId }: SectionMessageProps) {
  const role = appearance === 'error' ? 'alert' : appearance === 'success' ? 'status' : undefined;
  return (
    <section className={`ui-section-message ui-section-message--${appearance}`} role={role} data-testid={testId}>
      <span className="ui-section-message__icon">
        <StatusIcon appearance={appearance} label={NAMES[appearance]} size={20} />
      </span>
      <div className="ui-section-message__body">
        {title !== undefined && <strong className="ui-section-message__title">{title}</strong>}
        {children !== undefined && <div className="ui-section-message__content">{children}</div>}
        {actions && actions.length > 0 && (
          <ul className="ui-section-message__actions">
            {actions.map((action) => (
              <li key={action.label}>
                {action.href ? (
                  <a className="ui-section-message__action" href={action.href} {...(action.onClick ? { onClick: action.onClick } : {})}>
                    {action.label}
                  </a>
                ) : (
                  <button type="button" className="ui-section-message__action" {...(action.onClick ? { onClick: action.onClick } : {})}>
                    {action.label}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
