import { isDateString, ValidateBy } from 'class-validator';
import { isDateWithinPastYears } from './calendar-date-range.js';

export function IsDateWithinPastYears(maxYears: number): PropertyDecorator {
  return ValidateBy({
    name: 'isDateWithinPastYears',
    constraints: [maxYears],
    validator: {
      validate: (value: unknown) =>
        typeof value === 'string' &&
        isDateString(value, { strict: true }) &&
        isDateWithinPastYears(new Date(value), maxYears),
      defaultMessage: (args) =>
        isDateString(args?.value, { strict: true })
          ? `${args?.property} must be between today and ${maxYears} years ago`
          : `${args?.property} must be a valid ISO 8601 date string`,
    },
  });
}
