import { useId, type ReactNode } from 'react';

import { StatusIcon } from '../icons/StatusIcon';
import { FieldContext, type FieldControlState } from './context';
import './field.css';

/**
 * Width of the control, by the length of what it holds: `xsmall` a code or a quantity, `small` a
 * date or a short number, `medium` a name, `large` an e-mail or a title, `xlarge` a long text line,
 * `full` the column. Labels and messages may be wider than the control.
 */
export type FieldWidth = 'xsmall' | 'small' | 'medium' | 'large' | 'xlarge' | 'full';

export type FieldProps = {
  /** Shown above the control. Omit only for a control that carries its own label, such as a checkbox. */
  label?: ReactNode;
  /** Keeps the label for screen readers only, for a control whose purpose is evident (a filter row). */
  isLabelHidden?: boolean;
  /** Id of the control; generated when omitted. */
  id?: string;
  isRequired?: boolean;
  isDisabled?: boolean;
  /** Format or hint under the control. Replaced by the error while there is one. */
  helperMessage?: ReactNode;
  /** Validation error under the control; also marks the control invalid. */
  errorMessage?: ReactNode;
  width?: FieldWidth;
  testId?: string;
  /** The control. Kit controls read the field's id and state by themselves. */
  children: ReactNode | ((control: FieldControlState) => ReactNode);
};

/**
 * One field of a form: label above, control, then helper or error below. The control takes its id,
 * `aria-describedby`, required, invalid and disabled state from the field.
 */
export function Field({
  label,
  isLabelHidden = false,
  id,
  isRequired = false,
  isDisabled = false,
  helperMessage,
  errorMessage,
  width = 'full',
  testId,
  children,
}: FieldProps) {
  const generated = useId();
  const controlId = id ?? `field-${generated}`;
  const messageId = `${controlId}-message`;
  const hasError = errorMessage !== undefined && errorMessage !== null && errorMessage !== false && errorMessage !== '';
  const hasHelper = helperMessage !== undefined && helperMessage !== null && helperMessage !== '';
  const state: FieldControlState = {
    id: controlId,
    ...(hasError || hasHelper ? { describedBy: messageId } : {}),
    isRequired,
    isInvalid: hasError,
    isDisabled,
  };
  return (
    <div className={`ui-field ui-field--${width}`} data-testid={testId}>
      {label !== undefined && (
        <label htmlFor={controlId} className={isLabelHidden ? 'ui-visually-hidden' : 'ui-field__label'}>
          {label}
          {isRequired && (
            <span className="ui-field__required" aria-hidden="true">
              {' '}*
            </span>
          )}
        </label>
      )}
      <div className="ui-field__control">
        <FieldContext.Provider value={state}>{typeof children === 'function' ? children(state) : children}</FieldContext.Provider>
      </div>
      <div id={messageId} className="ui-field__message" aria-live="polite">
        {hasError ? (
          <span className="ui-field__error">
            <StatusIcon appearance="error" size={14} />
            <span>{errorMessage}</span>
          </span>
        ) : (
          hasHelper && <span className="ui-field__helper">{helperMessage}</span>
        )}
      </div>
    </div>
  );
}
