import { FormControl, ValidatorFn, Validators } from '@angular/forms';

export function requiredTextValidators(maxLength: number): ValidatorFn[] {
  return [
    Validators.required,
    Validators.pattern(/\S/),
    Validators.maxLength(maxLength),
  ];
}

export function createRequiredTextControl(
  maxLength: number,
  initialValue = '',
): FormControl<string> {
  return new FormControl(initialValue, {
    nonNullable: true,
    validators: requiredTextValidators(maxLength),
  });
}
