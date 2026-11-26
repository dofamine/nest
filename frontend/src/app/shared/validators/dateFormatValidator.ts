import { ValidatorFn } from '@angular/forms';

export const dateFormatValidator: ValidatorFn = (control) => {
  const value = control.value as string;
  if (!value) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return { data: true };

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
    ? null
    : { date: true };
};
