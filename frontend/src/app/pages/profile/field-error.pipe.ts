import { Pipe, PipeTransform } from '@angular/core';
import { ValidationErrors } from '@angular/forms';
import { IProfileField } from './profile.model';

@Pipe({ name: 'fieldError' })
export class FieldErrorPipe implements PipeTransform {
  transform(
    errors: ValidationErrors | null,
    field: IProfileField,
    showError: boolean,
  ): string | null {
    if (!errors || !showError) return null;

    if (errors['date']) {
      return 'Enter a valid birthday in DD-MM-YYYY format.';
    }
    if (errors['dateRange']) {
      return `Enter a date between today and ${errors['dateRange'].maxYears} years ago.`;
    }

    if (errors['maxlength']) {
      return `${field.label} must be ${errors['maxlength'].requiredLength} characters or fewer.`;
    }
    if (errors['minlength']) {
      return `${field.label} must be at least ${errors['minlength'].requiredLength} characters.`;
    }
    if (errors['pattern']) {
      return field.key === 'phoneNumber'
        ? 'Select a country code and enter a local number using digits only.'
        : `${field.label} must not contain digits.`;
    }
    return `Enter a valid ${field.label.toLowerCase()}.`;
  }
}
