# Phone input

Import `PhoneInputComponent` and `ReactiveFormsModule` into the consuming
standalone component. The control uses PrimeNG InputGroup, Select and InputText
and follows the application's theme.

```ts
import { FormControl, Validators } from '@angular/forms';

readonly
phone = new FormControl('', { nonNullable: true, validators: Validators.required });
```

```html
<label for="contact-phone">Phone number</label>
<app-phone-input
  inputId="contact-phone"
  [formControl]="phone"
  [invalid]="phone.invalid && (phone.dirty || phone.touched)"
/>
```

`formControlName="phone"` also works inside a parent form group.

The input and output value is a string such as `39-3331234567`: dialing prefix
without `+`, a hyphen, then the local number. `phone.setValue('90-5321234567')`
selects Turkey (+90) and fills the local number. An empty number emits `''`,
allowing `Validators.required` to work normally. Null values also reset the control.
Only the first hyphen separates the prefix; local-number formatting is preserved.
Validation remains the consuming form's responsibility, with the same `invalid`
input for error styling; this control does not validate a country's numbering plan.

Shared dialing prefixes cannot uniquely identify a country. Italy is preferred
for +39; otherwise the current matching selection or first matching country is
used. Unknown prefixes are preserved and displayed as a custom calling-code option.

Use `phone.setValue(...)` to populate both fields, `phone.reset()` to restore
Italy and an empty number, and `phone.disable()` to disable both inputs.
Programmatic updates and disabling do not emit user changes. Each instance gets
a unique input ID unless `inputId` is supplied.

Inputs: `inputId`, `placeholder`, `invalid`, `ariaLabel`, `ariaLabelledBy`, and
`ariaDescribedBy`. Touched state is reported when either input loses focus.

Country names, flags and dialing prefixes are bundled in `app/shared/forms/phone-input/config.ts` from
[mledoze/countries](https://github.com/mledoze/countries), under
[ODbL-1.0](https://opendatacommons.org/licenses/odbl/1-0/).
Countries without a dialing prefix are shown but disabled. Flags use system
emoji, so their appearance depends on the operating system. No country data or
flag images are fetched at runtime.
