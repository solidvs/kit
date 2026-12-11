import { Popover } from '@base-ui/react/popover';
import { useEffect, useRef, useState, type FocusEventHandler, type KeyboardEvent } from 'react';

import { IconButton } from '../button/Button';
import { useFieldProps } from '../field/context';
import { createIcon } from '../icons/Icon';
import { Textfield } from '../textfield/Textfield';
import { Calendar } from './Calendar';
import { brToIso, isoToBr, isWithin, maskBr } from './date';
import './date-picker.css';

const CalendarIcon = createIcon('Calendar', 'CalendarIcon');
const CloseIcon = createIcon('Close', 'CloseIcon');

export type DatePickerProps = {
  /** "AAAA-MM-DD", or empty for no date. */
  value: string;
  /** Receives "AAAA-MM-DD", or empty while the typed text is not a whole, real date. */
  onChange: (value: string) => void;
  /** First and last dates that can be chosen, "AAAA-MM-DD" (inclusive). */
  minDate?: string | undefined;
  maxDate?: string | undefined;
  id?: string;
  name?: string;
  isRequired?: boolean;
  isDisabled?: boolean;
  isInvalid?: boolean;
  /** Shows a button that empties the field while it has a date. */
  isClearable?: boolean;
  isCompact?: boolean;
  placeholder?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
  onBlur?: FocusEventHandler<HTMLInputElement>;
  testId?: string;
};

function problemOf(text: string, minDate?: string, maxDate?: string): string {
  if (text === '') return '';
  const iso = brToIso(text);
  if (!iso) return text.length < 10 ? 'Data incompleta: use dd/mm/aaaa.' : 'Data inexistente.';
  if (!isWithin(iso, minDate, maxDate)) {
    if (minDate && iso < minDate) return `Informe uma data a partir de ${isoToBr(minDate)}.`;
    return `Informe uma data até ${isoToBr(maxDate)}.`;
  }
  return '';
}

/**
 * Date field: type dd/mm/aaaa (the slashes come by themselves) or pick the day in the calendar
 * (button, or the down arrow). The value stays "AAAA-MM-DD". Like the browser's date input, a text
 * that is not a date gives an empty value and holds the form back until it is fixed.
 */
export function DatePicker({
  value,
  onChange,
  minDate,
  maxDate,
  id,
  name,
  isRequired,
  isDisabled,
  isInvalid,
  isClearable = true,
  isCompact = false,
  placeholder = 'dd/mm/aaaa',
  'aria-label': ariaLabel,
  'aria-describedby': ariaDescribedBy,
  onBlur,
  testId,
}: DatePickerProps) {
  const field = useFieldProps({ id, isRequired, isDisabled, isInvalid, 'aria-describedby': ariaDescribedBy });
  const [text, setText] = useState(() => isoToBr(value));
  const [isOpen, setOpen] = useState(false);
  const [wasLeft, setLeft] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // A value set from outside (a reset, a load) replaces what was typed.
  useEffect(() => {
    if ((brToIso(text) ?? '') !== value) setText(isoToBr(value));
  }, [value]);

  const problem = problemOf(text, minDate, maxDate);
  useEffect(() => {
    inputRef.current?.setCustomValidity(problem);
  }, [problem]);

  const type = (typed: string) => {
    const masked = maskBr(typed);
    setText(masked);
    const iso = brToIso(masked) ?? '';
    if (iso !== value) onChange(iso);
  };

  const choose = (iso: string) => {
    setText(isoToBr(iso));
    setLeft(false);
    if (iso !== value) onChange(iso);
    setOpen(false);
  };

  const clear = () => {
    setText('');
    if (value !== '') onChange('');
    inputRef.current?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' && !field.isDisabled) {
      event.preventDefault();
      setOpen(true);
    }
  };

  return (
    <Popover.Root open={isOpen} onOpenChange={setOpen}>
      <div ref={anchorRef} className="ui-date-picker" data-testid={testId}>
        <Textfield
          ref={inputRef}
          id={field.id}
          name={name}
          value={text}
          onChange={(event) => type(event.target.value)}
          onKeyDown={onKeyDown}
          onBlur={(event) => {
            setLeft(true);
            onBlur?.(event);
          }}
          placeholder={placeholder}
          inputMode="numeric"
          autoComplete="off"
          maxLength={10}
          isCompact={isCompact}
          isDisabled={field.isDisabled}
          isInvalid={field.isInvalid || (wasLeft && problem !== '')}
          required={field.isRequired}
          aria-label={ariaLabel}
          aria-describedby={field.describedBy}
          elemAfterInput={
            <span className="ui-date-picker__buttons">
              {isClearable && text !== '' && !field.isDisabled && (
                <IconButton icon={CloseIcon} label="Limpar data" appearance="subtle" spacing="compact" onClick={clear} />
              )}
              <Popover.Trigger
                disabled={field.isDisabled}
                render={<IconButton icon={CalendarIcon} label="Abrir calendário" appearance="subtle" spacing="compact" isDisabled={field.isDisabled} />}
              />
            </span>
          }
        />
      </div>
      <Popover.Portal>
        <Popover.Positioner className="ui-date-picker__positioner" anchor={anchorRef} side="bottom" align="start" sideOffset={4} collisionPadding={8}>
          <Popover.Popup className="ui-date-picker__popup" aria-label="Escolher data" finalFocus={inputRef}>
            <Calendar value={brToIso(text) ?? value} onChange={choose} minDate={minDate} maxDate={maxDate} autoFocus />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
