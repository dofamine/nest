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

    if (errors['birthday']) {
      return 'Enter a valid birthday in the format YYYY-MM-DD.';
    }

    if (errors['maxlength']) {
      return `${field.label} must be ${errors['maxlength'].requiredLength} characters or fewer.`;
    }
    if (errors['pattern']) {
      return field.key === 'phoneNumber'
        ? 'Enter a phone number in the format 333-333-33-33.'
        : `${field.label} must not contain digits.`;
    }
    return `Enter a valid ${field.label.toLowerCase()}.`;
  }
}
