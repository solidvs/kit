import { describe, expect, it } from 'vitest';

import { addMonths, brToIso, isoToBr, isWithin, longDatePt, maskBr, monthGrid, parseIso } from './date';

describe('dates', () => {
  it('converts between dd/mm/aaaa and ISO, rejecting dates that do not exist', () => {
    expect(brToIso('31/12/2026')).toBe('2026-12-31');
    expect(brToIso('29/02/2028')).toBe('2028-02-29');
    expect(brToIso('29/02/2026')).toBeNull();
    expect(brToIso('31/04/2026')).toBeNull();
    expect(brToIso('3/12/2026')).toBeNull();
    expect(isoToBr('2026-01-05')).toBe('05/01/2026');
    expect(isoToBr('')).toBe('');
    expect(isoToBr('2026-13-01')).toBe('');
    expect(parseIso('2026-02-30')).toBeNull();
  });

  it('masks typing into dd/mm/aaaa', () => {
    expect(maskBr('3')).toBe('3');
    expect(maskBr('31')).toBe('31');
    expect(maskBr('311')).toBe('31/1');
    expect(maskBr('3112')).toBe('31/12');
    expect(maskBr('31122026')).toBe('31/12/2026');
    expect(maskBr('31/12/20261')).toBe('31/12/2026');
    expect(maskBr('3/')).toBe('03/');
    expect(maskBr('03/4/')).toBe('03/04/');
    expect(maskBr('ab12')).toBe('12');
  });

  it('moves by months, clamped to the end of a shorter month', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2026-12-15', 1)).toBe('2027-01-15');
    expect(addMonths('2026-01-15', -1)).toBe('2025-12-15');
  });

  it('lays a month out in weeks starting on Sunday', () => {
    const weeks = monthGrid(2026, 12);
    expect(weeks[0]![0]).toBe('2026-11-29');
    expect(weeks.at(-1)!.at(-1)).toBe('2027-01-02');
    expect(weeks.flat()).toContain('2026-12-31');
    expect(weeks.every((week) => week.length === 7)).toBe(true);
  });

  it('checks bounds and names a day', () => {
    expect(isWithin('2026-12-10', '2026-12-10', null)).toBe(true);
    expect(isWithin('2026-12-09', '2026-12-10', null)).toBe(false);
    expect(isWithin('2026-12-11', undefined, '2026-12-10')).toBe(false);
    expect(longDatePt('2026-12-31')).toBe('quinta-feira, 31 de dezembro de 2026');
  });
});

describe('time of day (DateTimePicker)', () => {
  it('masks digits as hh:mm and accepts only real times', async () => {
    const { maskTime, parseTime } = await import('./DateTimePicker');
    expect(maskTime('1730')).toBe('17:30');
    expect(maskTime('9')).toBe('9');
    expect(maskTime('17a3')).toBe('17:3');
    expect(parseTime('17:30')).toBe('17:30');
    expect(parseTime('24:00')).toBeNull();
    expect(parseTime('7:30')).toBeNull();
  });
});
