import { type FormEvent, type FormHTMLAttributes, type ReactNode } from 'react';

import './form.css';

export type FormProps = Omit<FormHTMLAttributes<HTMLFormElement>, 'onSubmit'> & {
  /** Called on submit; the page does not reload. Native validation (required, dates) runs first. */
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  testId?: string;
  children: ReactNode;
};

/** A form: one column of fields 16 px apart, sections 24 px apart, the footer last. */
export function Form({ onSubmit, testId, className, children, ...rest }: FormProps) {
  return (
    <form
      className={['ui-form', className ?? ''].filter(Boolean).join(' ')}
      data-testid={testId}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(event);
      }}
      {...rest}
    >
      {children}
    </form>
  );
}

export type FormSectionProps = {
  title?: ReactNode;
  description?: ReactNode;
  headingLevel?: 2 | 3 | 4;
  testId?: string;
  children: ReactNode;
};

/** Related fields under a short title. */
export function FormSection({ title, description, headingLevel = 3, testId, children }: FormSectionProps) {
  const Heading = `h${headingLevel}` as 'h3';
  return (
    <div className="ui-form-section" data-testid={testId}>
      {(title !== undefined || description !== undefined) && (
        <div className="ui-form-section__header">
          {title !== undefined && <Heading className="ui-form-section__title">{title}</Heading>}
          {description !== undefined && <div className="ui-form-section__description">{description}</div>}
        </div>
      )}
      <div className="ui-form-section__fields">{children}</div>
    </div>
  );
}

export type FormRowProps = {
  testId?: string;
  children: ReactNode;
};

/**
 * Short fields side by side (two dates, a code and a name). Every field starts at the same line, as
 * each has its label above; on a narrow screen they wrap one under the other.
 */
export function FormRow({ testId, children }: FormRowProps) {
  return (
    <div className="ui-form-row" data-testid={testId}>
      {children}
    </div>
  );
}

export type FormFooterProps = {
  /** `end` (default) for cards, dialogs and pages alike, so the primary action is always in one place. */
  align?: 'start' | 'end';
  /** Text at the start of the footer, such as what the action will change. */
  description?: ReactNode;
  testId?: string;
  /** The buttons: "Cancelar" (subtle) first, the primary action last. */
  children: ReactNode;
};

/** The actions of a form, at its bottom. */
export function FormFooter({ align = 'end', description, testId, children }: FormFooterProps) {
  return (
    <div className={`ui-form-footer ui-form-footer--${align}`} data-testid={testId}>
      {description !== undefined && <div className="ui-form-footer__description">{description}</div>}
      <div className="ui-form-footer__actions">{children}</div>
    </div>
  );
}
