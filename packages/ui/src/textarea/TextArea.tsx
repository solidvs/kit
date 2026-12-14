import { forwardRef, type ChangeEventHandler, type TextareaHTMLAttributes } from 'react';

import { useFieldProps } from '../field/context';
import './textarea.css';

export type TextAreaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'disabled' | 'children'> & {
  isDisabled?: boolean;
  isInvalid?: boolean;
  isRequired?: boolean;
  /** Lines shown before it scrolls; the person can still drag it taller. */
  minimumRows?: number;
  /** Fixed height instead of growing with the text. */
  resize?: 'smart' | 'vertical' | 'none';
  value?: string;
  onChange?: ChangeEventHandler<HTMLTextAreaElement>;
  testId?: string;
};

/** Multi-line text, for content longer than one line (an observation, a justification). */
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  { isDisabled, isInvalid, isRequired, minimumRows = 3, resize = 'smart', id, 'aria-describedby': ariaDescribedBy, testId, className, style, ...rest },
  ref,
) {
  const field = useFieldProps({ id, isDisabled, isInvalid, isRequired, 'aria-describedby': ariaDescribedBy });
  return (
    <textarea
      ref={ref}
      id={field.id}
      rows={minimumRows}
      disabled={field.isDisabled}
      required={field.isRequired || undefined}
      aria-invalid={field.isInvalid || undefined}
      aria-describedby={field.describedBy}
      data-testid={testId}
      style={{ ['--ui-textarea-rows' as string]: minimumRows, ...style }}
      className={['ui-textarea', `ui-textarea--${resize}`, field.isInvalid ? 'ui-textarea--invalid' : '', className ?? ''].filter(Boolean).join(' ')}
      {...rest}
    />
  );
});
