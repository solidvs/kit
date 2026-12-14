/*
 * Calendar dates as ISO strings ("2026-12-31"), the value every date field exchanges. No time and no
 * time zone: a date picked is the same date for whoever reads it. ISO strings compare in date order.
 */

export type IsoDate = string;

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
const BR = /^(\d{2})\/(\d{2})\/(\d{4})$/;

export const MONTHS_PT = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const WEEKDAYS_PT = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
export const WEEKDAYS_SHORT_PT = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

const pad = (value: number, length = 2) => String(value).padStart(length, '0');

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** The parts of a valid ISO date, or `null`. */
export function parseIso(value: string | null | undefined): { year: number; month: number; day: number } | null {
  const match = value ? ISO.exec(value) : null;
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return null;
  return { year, month, day };
}

export function toIso(year: number, month: number, day: number): IsoDate {
  return `${pad(year, 4)}-${pad(month)}-${pad(day)}`;
}

/** "31/12/2026" → "2026-12-31"; `null` when it is not a real date. */
export function brToIso(value: string): IsoDate | null {
  const match = BR.exec(value.trim());
  if (!match) return null;
  const iso = toIso(Number(match[3]), Number(match[2]), Number(match[1]));
  return parseIso(iso) ? iso : null;
}

/** "2026-12-31" → "31/12/2026"; empty when the value is not a date. */
export function isoToBr(value: string | null | undefined): string {
  const parts = parseIso(value);
  return parts ? `${pad(parts.day)}/${pad(parts.month)}/${pad(parts.year, 4)}` : '';
}

/**
 * Typing mask: keeps digits only and inserts the slashes, so "31122026" reads "31/12/2026".
 * A slash typed by the person after one digit pads it ("3/" → "03/").
 */
export function maskBr(typed: string): string {
  const padded = typed.replace(/^(\d)\//, '0$1/').replace(/^(\d{2}\/)(\d)\//, '$10$2/');
  const digits = padded.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits.length === 2 && /\/$/.test(typed) ? `${digits}/` : digits;
  if (digits.length <= 4) {
    const head = `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits.length === 4 && /\/$/.test(typed) ? `${head}/` : head;
  }
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

export function addDays(iso: IsoDate, days: number): IsoDate {
  const parts = parseIso(iso)!;
  const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + days));
  return toIso(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
}

/** Same day `months` later, clamped to the end of a shorter month. */
export function addMonths(iso: IsoDate, months: number): IsoDate {
  const parts = parseIso(iso)!;
  const index = parts.year * 12 + (parts.month - 1) + months;
  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;
  return toIso(year, month, Math.min(parts.day, daysInMonth(year, month)));
}

/** 0 = Sunday. */
export function weekday(iso: IsoDate): number {
  const parts = parseIso(iso)!;
  return new Date(Date.UTC(parts.year, parts.month - 1, parts.day)).getUTCDay();
}

/** The weeks shown for a month, Sunday first, padded with the days of the months around it. */
export function monthGrid(year: number, month: number): IsoDate[][] {
  const first = toIso(year, month, 1);
  let cursor = addDays(first, -weekday(first));
  const weeks: IsoDate[][] = [];
  do {
    const week: IsoDate[] = [];
    for (let i = 0; i < 7; i += 1) {
      week.push(cursor);
      cursor = addDays(cursor, 1);
    }
    weeks.push(week);
  } while (parseIso(cursor)!.month === month);
  return weeks;
}

/** Whether the date is inside the optional bounds (both inclusive). */
export function isWithin(iso: IsoDate, min?: IsoDate | null, max?: IsoDate | null): boolean {
  return (!min || iso >= min) && (!max || iso <= max);
}

/** Today in the browser's calendar. */
export function todayIso(now = new Date()): IsoDate {
  return toIso(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

/** "quinta-feira, 31 de dezembro de 2026", the accessible name of a day. */
export function longDatePt(iso: IsoDate): string {
  const parts = parseIso(iso)!;
  return `${WEEKDAYS_PT[weekday(iso)]}, ${parts.day} de ${MONTHS_PT[parts.month - 1]} de ${parts.year}`;
}
