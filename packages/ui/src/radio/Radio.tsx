import { Radio as BaseRadio } from '@base-ui/react/radio';
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group';
import { useId, type ReactNode } from 'react';

import { StatusIcon } from '../icons/StatusIcon';
import '../checkbox/checkbox.css';
import './radio.css';

export type RadioOption = {
  value: string;
  label: ReactNode;
  /** Second line under the label. */
  description?: ReactNode;
  isDisabled?: boolean;
};

export type RadioGroupProps = {
  /** Title of the group, above the options (its legend). */
  label: ReactNode;
  /** What the choice means, under the title and before the options. */
  description?: ReactNode;
  options: RadioOption[];
  /** The chosen option; '' for none. */
  value: string;
  onChange: (value: string) => void;
  name?: string;
  isRequired?: boolean;
  isDisabled?: boolean;
  /** Hint under the options. Replaced by the error while there is one. */
  helperMessage?: ReactNode;
  errorMessage?: ReactNode;
  /** Options side by side instead of one per line. */
  isInline?: boolean;
  testId?: string;
};

/** One choice among a few options that are all visible (more than five: use a Select). */
export function RadioGroup({
  label,
  description,
  options,
  value,
  onChange,
  name,
  isRequired = false,
  isDisabled = false,
  helperMessage,
  errorMessage,
  isInline = false,
  testId,
}: RadioGroupProps) {
  const legendId = useId();
  const messageId = useId();
  const descriptionId = useId();
  const optionId = useId();
  const hasError = errorMessage !== undefined && errorMessage !== null && errorMessage !== '';
  const hasHelper = helperMessage !== undefined && helperMessage !== null && helperMessage !== '';
  const describedBy = [description !== undefined ? descriptionId : '', hasError || hasHelper ? messageId : ''].filter(Boolean).join(' ') || undefined;
  return (
    <div className="ui-checkbox-group" data-testid={testId}>
      <div id={legendId} className="ui-checkbox-group__legend">
        {label}
        {isRequired && (
          <span className="ui-checkbox__required" aria-hidden="true">
            {' '}*
          </span>
        )}
      </div>
      {description !== undefined && (
        <div id={descriptionId} className="ui-checkbox-group__description">
          {description}
        </div>
      )}
      <BaseRadioGroup
        className={`ui-checkbox-group__items${isInline ? ' ui-checkbox-group__items--inline' : ''}`}
        value={value === '' ? null : value}
        onValueChange={(next) => onChange(String(next))}
        disabled={isDisabled}
        required={isRequired}
        aria-labelledby={legendId}
        aria-describedby={describedBy}
        aria-invalid={hasError || undefined}
        {...(name ? { name } : {})}
      >
        {options.map((option, index) => {
          const disabled = isDisabled || option.isDisabled === true;
          const descId = `${optionId}-${index}`;
          return (
            <label key={option.value} className="ui-checkbox" data-disabled={disabled || undefined}>
              <BaseRadio.Root
                className="ui-radio__circle"
                value={option.value}
                disabled={disabled}
                aria-invalid={hasError || undefined}
                aria-describedby={option.description !== undefined ? descId : undefined}
              >
                <BaseRadio.Indicator className="ui-radio__dot" keepMounted={false} />
              </BaseRadio.Root>
              <span className="ui-checkbox__text">
                <span className="ui-checkbox__label">{option.label}</span>
                {option.description !== undefined && (
                  <span id={descId} className="ui-checkbox__description">
                    {option.description}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </BaseRadioGroup>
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
    </div>
  );
}
