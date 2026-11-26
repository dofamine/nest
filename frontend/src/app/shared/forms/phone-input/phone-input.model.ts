import { FormControl } from '@angular/forms';

export interface IPhoneCountry {
  code: string;
  name: string;
  dialCode: string;
  flag: string;
  disabled: boolean;
}

export interface IPhoneInputForm {
  countryCode: FormControl<string>;
  nationalNumber: FormControl<string>;
}
