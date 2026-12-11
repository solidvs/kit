import { useEffect, useId, useRef, useState } from 'react';

import { useFieldProps } from '../field/context';
import { Textfield } from '../textfield/Textfield';
import { DatePicker } from './DatePicker';
import './date-picker.css';

export type DateTimePickerProps = {
  /** "AAAA-MM-DDTHH:mm" (the browser's datetime-local format), or empty. */
  value: string;
  /** Receives "AAAA-MM-DDTHH:mm", or empty while the date or the time is not whole. */
  onChange: (value: string) => void;
  /** First and last days that can be chosen, "AAAA-MM-DD". */
  minDate?: string | undefined;
  maxDate?: string | undefined;
  id?: string;
  isRequired?: boolean;
  isDisabled?: boolean;
  isInvalid?: boolean;
  isCompact?: boolean;
  'aria-describedby'?: string;
  testId?: string;
};

/** "hh:mm" as typed: digits only, the colon comes by itself. */
export function maskTime(typed: string): string {
  const digits = typed.replace(/\D/g, '').slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}:${digits.slice(2)}` : digits;
}

/** "hh:mm" of a real time of day, or null. */
export function parseTime(text: string): string | null {
  const match = /^(\d{2}):(\d{2})$/.exec(text);
  if (!match) return null;
  return Number(match[1]) <= 23 && Number(match[2]) <= 59 ? text : null;
}

function problemOf(time: string): string {
  if (time === '') return '';
  if (time.length < 5) return 'Hora incompleta: use hh:mm.';
  return parseTime(time) ? '' : 'Hora inexistente.';
}

/**
 * Date and time of day, side by side: the date picker and a time typed as hh:mm. Stands in for the
 * browser's datetime-local input and keeps its value format; one part missing gives an empty value,
 * and a half-typed time holds the form back, as the browser's input does.
 */
export function DateTimePicker({
  value,
  onChange,
  minDate,
  maxDate,
  id,
  isRequired,
  isDisabled,
  isInvalid,
  isCompact = false,
  'aria-describedby': ariaDescribedBy,
  testId,
}: DateTimePickerProps) {
  const field = useFieldProps({ id, isRequired, isDisabled, isInvalid, 'aria-describedby': ariaDescribedBy });
  const timeId = useId();
  const [date, setDate] = useState(() => value.slice(0, 10));
  const [time, setTime] = useState(() => value.slice(11, 16));
  const [wasLeft, setLeft] = useState(false);
  const timeRef = useRef<HTMLInputElement>(null);

  // A value set from outside (a reset, a load) replaces both parts.
  useEffect(() => {
    const current = date && parseTime(time) ? `${date}T${time}` : '';
    if (current !== value) {
      setDate(value.slice(0, 10));
      setTime(value.slice(11, 16));
    }
  }, [value]);

  const emit = (nextDate: string, nextTime: string) => {
    const next = nextDate && parseTime(nextTime) ? `${nextDate}T${nextTime}` : '';
    if (next !== value) onChange(next);
  };

  const problem = problemOf(time);
  useEffect(() => {
    timeRef.current?.setCustomValidity(problem);
  }, [problem]);

  return (
    <div className="ui-date-time-picker" data-testid={testId}>
      <DatePicker
        value={date}
        onChange={(next) => {
          setDate(next);
          emit(next, time);
        }}
        minDate={minDate}
        maxDate={maxDate}
        {...(field.id ? { id: field.id } : {})}
        isRequired={field.isRequired}
        isDisabled={field.isDisabled}
        isInvalid={field.isInvalid}
        isCompact={isCompact}
        {...(field.describedBy ? { 'aria-describedby': field.describedBy } : {})}
      />
      <div className="ui-date-time-picker__time">
        <Textfield
          ref={timeRef}
          id={timeId}
          value={time}
          onChange={(event) => {
            const next = maskTime(event.target.value);
            setTime(next);
            emit(date, next);
          }}
          onBlur={() => setLeft(true)}
          placeholder="hh:mm"
          inputMode="numeric"
          autoComplete="off"
          maxLength={5}
          isCompact={isCompact}
          isDisabled={field.isDisabled}
          isInvalid={field.isInvalid || (wasLeft && problem !== '')}
          required={field.isRequired}
          aria-label="Hora"
          {...(field.describedBy ? { 'aria-describedby': field.describedBy } : {})}
        />
      </div>
    </div>
  );
}
