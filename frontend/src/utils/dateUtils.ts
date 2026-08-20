export const HOLIDAYS_2026_ID = [
  '2026-01-01', // New Year
  '2026-01-27', // Isra Mi'raj
  '2026-01-29', // Tahun Baru Imlek
  '2026-03-19', // Nyepi
  '2026-03-31', // Idul Fitri
  '2026-04-01', // Idul Fitri
  '2026-04-03', // Wafat Isa Almasih
  '2026-05-01', // Hari Buruh
  '2026-05-14', // Kenaikan Isa Almasih
  '2026-05-23', // Hari Raya Waisak
  '2026-06-01', // Hari Lahir Pancasila
  '2026-06-17', // Idul Adha
  '2026-07-07', // Tahun Baru Islam
  '2026-08-17', // HUT RI
  '2026-09-15', // Maulid Nabi
  '2026-12-25', // Natal
];

export function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isHoliday(date: Date): boolean {
  return HOLIDAYS_2026_ID.includes(formatDate(date));
}

export function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function daysBetween(a: Date, b: Date): number {
  const oneDay = 1000 * 60 * 60 * 24;
  // Ensure we compare dates without time differences
  const dateA = new Date(a.getFullYear(), a.getMonth(), a.getDate());
  const dateB = new Date(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((dateB.getTime() - dateA.getTime()) / oneDay);
}

export function snapToWorkday(date: Date, direction: 'forward' | 'backward'): Date {
  let currentDate = new Date(date);
  while (isWeekend(currentDate) || isHoliday(currentDate)) {
    currentDate = addDays(currentDate, direction === 'forward' ? 1 : -1);
  }
  return currentDate;
}
