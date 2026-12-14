import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

import { IconButton } from '../button/Button';
import { createIcon } from '../icons/Icon';
import {
  addDays,
  addMonths,
  isWithin,
  longDatePt,
  monthGrid,
  MONTHS_PT,
  parseIso,
  todayIso,
  toIso,
  weekday,
  WEEKDAYS_PT,
  WEEKDAYS_SHORT_PT,
  type IsoDate,
} from './date';
import './calendar.css';

const ChevronLeftIcon = createIcon('ChevronLeft', 'ChevronLeftIcon');
const ChevronRightIcon = createIcon('ChevronRight', 'ChevronRightIcon');

export type CalendarProps = {
  /** The chosen date, "AAAA-MM-DD", or empty. */
  value: string;
  onChange: (value: IsoDate) => void;
  /** First and last dates that can be chosen (inclusive). */
  minDate?: string | undefined;
  maxDate?: string | undefined;
  /** Moves focus to the selected day (or today) when the calendar appears. */
  autoFocus?: boolean;
  testId?: string;
};

function clamp(iso: IsoDate, min?: string, max?: string): IsoDate {
  if (min && iso < min) return min;
  if (max && iso > max) return max;
  return iso;
}

/**
 * Month grid in Portuguese, Sunday first. Keyboard: arrows move a day or a week, Home and End go to
 * the start and end of the week, Page Up and Page Down change the month (with Shift, the year).
 */
export function Calendar({ value, onChange, minDate, maxDate, autoFocus = false, testId }: CalendarProps) {
  const selected = parseIso(value) ? value : '';
  const [focused, setFocused] = useState<IsoDate>(() => clamp(selected || todayIso(), minDate, maxDate));
  const gridRef = useRef<HTMLTableElement>(null);
  const shouldFocus = useRef(autoFocus);
  const { year, month } = parseIso(focused)!;
  const today = todayIso();

  useEffect(() => {
    if (!shouldFocus.current) return;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${focused}"]`)?.focus();
  }, [focused]);

  const move = (next: IsoDate) => {
    shouldFocus.current = true;
    setFocused(clamp(next, minDate, maxDate));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const steps: Record<string, () => IsoDate> = {
      ArrowLeft: () => addDays(focused, -1),
      ArrowRight: () => addDays(focused, 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      Home: () => addDays(focused, -weekday(focused)),
      End: () => addDays(focused, 6 - weekday(focused)),
      PageUp: () => addMonths(focused, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(focused, event.shiftKey ? 12 : 1),
    };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    move(step());
  };

  const showMonth = (delta: number) => {
    shouldFocus.current = false;
    setFocused(addMonths(focused, delta));
  };
  const firstOfMonth = toIso(year, month, 1);
  const canGoBack = !minDate || addDays(firstOfMonth, -1) >= minDate;
  const canGoForward = !maxDate || addMonths(firstOfMonth, 1) <= maxDate;
  const monthName = MONTHS_PT[month - 1]!;
  const title = `${monthName.charAt(0).toUpperCase()}${monthName.slice(1)} de ${year}`;

  return (
    <div className="ui-calendar" data-testid={testId}>
      <div className="ui-calendar__header">
        <IconButton icon={ChevronLeftIcon} label="Mês anterior" appearance="subtle" spacing="compact" isDisabled={!canGoBack} onClick={() => showMonth(-1)} />
        <span className="ui-calendar__title" aria-live="polite">
          {title}
        </span>
        <IconButton icon={ChevronRightIcon} label="Próximo mês" appearance="subtle" spacing="compact" isDisabled={!canGoForward} onClick={() => showMonth(1)} />
      </div>
      <table ref={gridRef} className="ui-calendar__grid" role="grid" aria-label={title} onKeyDown={onKeyDown}>
        <thead>
          <tr>
            {WEEKDAYS_SHORT_PT.map((short, index) => (
              <th key={short} scope="col" abbr={WEEKDAYS_PT[index]} className="ui-calendar__weekday">
                {short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {monthGrid(year, month).map((week) => (
            <tr key={week[0]}>
              {week.map((day) => {
                const isSelected = day === selected;
                const isOutside = parseIso(day)!.month !== month;
                const isAvailable = isWithin(day, minDate, maxDate);
                return (
                  <td key={day} role="gridcell" aria-selected={isSelected || undefined}>
                    <button
                      type="button"
                      className="ui-calendar__day"
                      data-date={day}
                      tabIndex={day === focused ? 0 : -1}
                      disabled={!isAvailable}
                      aria-label={longDatePt(day)}
                      aria-current={day === today ? 'date' : undefined}
                      {...(isSelected ? { 'data-selected': '' } : {})}
                      {...(isOutside ? { 'data-outside': '' } : {})}
                      {...(day === today ? { 'data-today': '' } : {})}
                      onClick={() => {
                        setFocused(day);
                        onChange(day);
                      }}
                    >
                      {parseIso(day)!.day}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
