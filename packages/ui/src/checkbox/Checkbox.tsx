import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import { useId, type ReactNode } from 'react';

import { useFieldProps } from '../field/context';
import { StatusIcon } from '../icons/StatusIcon';
import './checkbox.css';

export type CheckboxProps = {
  /** Text to the right of the box; clicking it toggles the box. */
  label: ReactNode;
  /** Second line under the label. */
  description?: ReactNode;
  isChecked: boolean;
  onChange: (isChecked: boolean) => void;
  /** Some, not all, of the boxes it stands for are checked. */
  isIndeterminate?: boolean;
  isDisabled?: boolean;
  isInvalid?: boolean;
  isRequired?: boolean;
  id?: string;
  name?: string;
  value?: string;
  'aria-describedby'?: string;
  testId?: string;
};

/** A box that is checked or not, with its own label (never the title of another field). */
export function Checkbox({
  label,
  description,
  isChecked,
  onChange,
  isIndeterminate = false,
  isDisabled,
  isInvalid,
  isRequired,
  id,
  name,
  value,
  'aria-describedby': ariaDescribedBy,
  testId,
}: CheckboxProps) {
  // The checkbox labels itself; from a field it takes only the description and the state.
  const field = useFieldProps({ isDisabled, isInvalid, isRequired, 'aria-describedby': ariaDescribedBy });
  const descriptionId = useId();
  const describedBy = [description !== undefined ? descriptionId : '', field.describedBy ?? ''].filter(Boolean).join(' ') || undefined;
  return (
    <label className="ui-checkbox" data-disabled={field.isDisabled || undefined} data-testid={testId}>
      <BaseCheckbox.Root
        className="ui-checkbox__box"
        checked={isChecked}
        indeterminate={isIndeterminate}
        onCheckedChange={(checked) => onChange(checked)}
        disabled={field.isDisabled}
        required={field.isRequired}
        {...(id ? { id } : {})}
        {...(name ? { name } : {})}
        {...(value !== undefined ? { value } : {})}
        aria-invalid={field.isInvalid || undefined}
        aria-describedby={describedBy}
      >
        <BaseCheckbox.Indicator className="ui-checkbox__indicator" keepMounted={false}>
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            {isIndeterminate ? (
              <path d="M4.5 8H11.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            ) : (
              <path d="M4 8.25L6.75 11L12 5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            )}
          </svg>
        </BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
      <span className="ui-checkbox__text">
        <span className="ui-checkbox__label">
          {label}
          {field.isRequired && (
            <span className="ui-checkbox__required" aria-hidden="true">
              {' '}*
            </span>
          )}
        </span>
        {description !== undefined && (
          <span id={descriptionId} className="ui-checkbox__description">
            {description}
          </span>
        )}
      </span>
    </label>
  );
}

export type CheckboxGroupProps = {
  /** Title of the group, above the boxes (its legend). */
  label: ReactNode;
  /** What the choice means, under the title and before the boxes. */
  description?: ReactNode;
  isRequired?: boolean;
  /** Hint under the boxes. Replaced by the error while there is one. */
  helperMessage?: ReactNode;
  errorMessage?: ReactNode;
  /** Boxes side by side instead of one per line. */
  isInline?: boolean;
  testId?: string;
  children: ReactNode;
};

/** Related boxes under one title, with a helper or an error below them. */
export function CheckboxGroup({ label, description, isRequired = false, helperMessage, errorMessage, isInline = false, testId, children }: CheckboxGroupProps) {
  const messageId = useId();
  const descriptionId = useId();
  const hasError = errorMessage !== undefined && errorMessage !== null && errorMessage !== '';
  const hasHelper = helperMessage !== undefined && helperMessage !== null && helperMessage !== '';
  return (
    <fieldset className="ui-checkbox-group" aria-describedby={[description !== undefined ? descriptionId : '', hasError || hasHelper ? messageId : ''].filter(Boolean).join(' ') || undefined} data-testid={testId}>
      <legend className="ui-checkbox-group__legend">
        {label}
        {isRequired && (
          <span className="ui-checkbox__required" aria-hidden="true">
            {' '}*
          </span>
        )}
      </legend>
      {description !== undefined && (
        <div id={descriptionId} className="ui-checkbox-group__description">
          {description}
        </div>
      )}
      <div className={`ui-checkbox-group__items${isInline ? ' ui-checkbox-group__items--inline' : ''}`}>{children}</div>
      <div id={messageId} className="ui-checkbox-group__message" aria-live="polite">
        {hasError ? (
          <span className="ui-checkbox-group__error">
            <StatusIcon appearance="error" size={14} />
            <span>{errorMessage}</span>
          </span>
        ) : (
          hasHelper && <span className="ui-checkbox-group__helper">{helperMessage}</span>
        )}
      </div>
    </fieldset>
  );
}
