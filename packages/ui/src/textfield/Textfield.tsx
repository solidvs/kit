import { Input } from '@base-ui/react/input';
import { forwardRef, useRef, type ChangeEventHandler, type InputHTMLAttributes, type MouseEvent, type ReactNode } from 'react';

import { useFieldProps } from '../field/context';
import './textfield.css';

export type TextfieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'disabled' | 'children'> & {
  /** 32px tall instead of 40px. */
  isCompact?: boolean;
  isDisabled?: boolean;
  isInvalid?: boolean;
  /** Content before the text, such as a search icon; it does not take focus. */
  elemBeforeInput?: ReactNode;
  /** Content after the text. */
  elemAfterInput?: ReactNode;
  value?: string;
  onChange?: ChangeEventHandler<HTMLInputElement>;
  testId?: string;
};

/** Single-line text input. Clicking anywhere in the field focuses the text. */
export const Textfield = forwardRef<HTMLInputElement, TextfieldProps>(function Textfield(
  { isCompact = false, isDisabled: ownDisabled, isInvalid: ownInvalid, elemBeforeInput, elemAfterInput, testId, className, id: ownId, required, 'aria-describedby': ownDescribedBy, ...inputProps },
  ref,
) {
  const field = useFieldProps({ id: ownId, isDisabled: ownDisabled, isInvalid: ownInvalid, isRequired: required, 'aria-describedby': ownDescribedBy });
  const { isDisabled, isInvalid } = field;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const focusInput = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === inputRef.current || isDisabled) return;
    event.preventDefault();
    inputRef.current?.focus();
  };
  const classes = [
    'ui-textfield',
    isCompact ? 'ui-textfield--compact' : '',
    isDisabled ? 'ui-textfield--disabled' : '',
    isInvalid ? 'ui-textfield--invalid' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <div className={classes} role="presentation" onMouseDown={focusInput} data-testid={testId && `${testId}-container`}>
      {elemBeforeInput}
      <Input
        ref={(node: HTMLElement | null) => {
          inputRef.current = node as HTMLInputElement | null;
          if (typeof ref === 'function') ref(node as HTMLInputElement | null);
          else if (ref) ref.current = node as HTMLInputElement | null;
        }}
        className="ui-textfield__input"
        id={field.id}
        disabled={isDisabled}
        required={field.isRequired || undefined}
        aria-invalid={isInvalid || undefined}
        aria-describedby={field.describedBy}
        data-testid={testId}
        {...inputProps}
      />
      {elemAfterInput}
    </div>
  );
});
