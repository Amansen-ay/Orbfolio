export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const WEEKDAYS_FROM_SUNDAY = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export function weekdayLabels(weekStartsOn: 0 | 1) {
  return [...WEEKDAYS_FROM_SUNDAY.slice(weekStartsOn), ...WEEKDAYS_FROM_SUNDAY.slice(0, weekStartsOn)];
}

export function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function addDays(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Adds months, clamping the day so Jan 31 + 1 month = Feb 28/29 (not Mar 3). */
export function addMonths(date: Date, months: number) {
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  return new Date(target.getFullYear(), target.getMonth(), Math.min(date.getDate(), lastDay));
}

export function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function isOutOfRange(date: Date, min?: Date, max?: Date) {
  return Boolean((min && date < min) || (max && date > max));
}

export function isMonthOutOfRange(year: number, month: number, min?: Date, max?: Date) {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  return Boolean((min && last < min) || (max && first > max));
}

export function clampDate(date: Date, min?: Date, max?: Date) {
  if (min && date < min) return min;
  if (max && date > max) return max;
  return date;
}

/** Stable "YYYY-MM-DD" key in local time. */
export function dateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** e.g. "15 January 2000" */
export function formatDisplay(date: Date) {
  return `${date.getDate()} ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}

/** Always 6 weeks (42 days) so the panel height never jumps between months. */
export function monthGrid(month: Date, weekStartsOn: 0 | 1) {
  const first = startOfMonth(month);
  const leading = (first.getDay() - weekStartsOn + 7) % 7;
  const start = addDays(first, -leading);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}
