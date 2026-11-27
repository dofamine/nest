import { ValidatorFn } from '@angular/forms';
// @ts-ignore
import { isDateWithinPastYears } from '@shared-validation/calendar-date-range';

function parseCalendarDate(value: unknown): Date | null {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
    ? date
    : null;
}

export const dateFormatValidator: ValidatorFn = (control) => {
  const value: unknown = control.value;
  if (value == null || value === '') return null;

  return parseCalendarDate(value) ? null : { date: true };
};

export function dateRangeValidator(maxYears: number): ValidatorFn {
  return (control) => {
    const date = parseCalendarDate(control.value);
    if (!date) return null;

    return isDateWithinPastYears(date, maxYears)
      ? null
      : { dateRange: { maxYears } };
  };
}
