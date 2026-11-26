import { Pipe, PipeTransform } from '@angular/core';
import { ValidationErrors } from '@angular/forms';

@Pipe({ name: 'controlError' })
export class ControlErrorPipe implements PipeTransform {
  transform(errors: ValidationErrors | null): string {
    if (!errors) return '';
    if (errors['required']) return 'This field is required.';
    if (errors['email']) return 'Enter a valid email address.';
    if (errors['date']) return 'Enter a valid date in DD-MM-YYYY format.';
    if (errors['dateRange'])
      return `Enter a date between today and ${errors['dateRange'].maxYears} years ago.`;
    if (errors['maxlength'])
      return `Use no more than ${errors['maxlength'].requiredLength} characters.`;
    return 'Enter a valid value.';
  }
}
