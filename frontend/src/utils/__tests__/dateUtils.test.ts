import { describe, it, expect } from 'vitest';
import { isWeekend, isHoliday, snapToWorkday, daysBetween, formatDate } from '../dateUtils';

describe('isWeekend', () => {
  it('returns true for Saturday', () => expect(isWeekend(new Date('2026-01-03'))).toBe(true));
  it('returns true for Sunday', () => expect(isWeekend(new Date('2026-01-04'))).toBe(true));
  it('returns false for Monday', () => expect(isWeekend(new Date('2026-01-05'))).toBe(false));
});

describe('isHoliday', () => {
  it('returns true for New Year 2026', () => expect(isHoliday(new Date('2026-01-01'))).toBe(true));
  it('returns true for HUT RI 2026', () => expect(isHoliday(new Date('2026-08-17'))).toBe(true));
  it('returns false for a regular workday', () => expect(isHoliday(new Date('2026-02-02'))).toBe(false));
});

describe('snapToWorkday', () => {
  it('snaps Saturday forward to Monday', () => {
    const result = snapToWorkday(new Date('2026-01-03'), 'forward');
    expect(formatDate(result)).toBe('2026-01-05');
  });
  it('returns same date if already a workday', () => {
    const result = snapToWorkday(new Date('2026-02-02'), 'forward');
    expect(formatDate(result)).toBe('2026-02-02');
  });
});

describe('daysBetween', () => {
  it('returns 9 for Jan 1 to Jan 10', () => {
    expect(daysBetween(new Date('2026-01-01'), new Date('2026-01-10'))).toBe(9);
  });
});
