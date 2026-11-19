import '@angular/compiler';
import {
  createEnvironmentInjector,
  DestroyRef,
  type EnvironmentInjector,
  runInInjectionContext,
} from '@angular/core';
import { FormBuilder, FormControl, Validators } from '@angular/forms';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PhoneInputComponent } from '../src/app/shared/components/phone-input/phone-input.component';

describe('PhoneInputComponent value accessor', () => {
  let injector: EnvironmentInjector;
  let component: PhoneInputComponent;
  let onChange: ReturnType<typeof vi.fn>;
  let onTouched: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    injector = createEnvironmentInjector(
      [],
      null as unknown as EnvironmentInjector,
    );
    component = runInInjectionContext(
      injector,
      () =>
        new PhoneInputComponent(
          new FormBuilder().nonNullable,
          injector.get(DestroyRef),
        ),
    );
    onChange = vi.fn();
    onTouched = vi.fn();
    component.registerOnChange(onChange);
    component.registerOnTouched(onTouched);
    component.ngOnInit();
  });

  afterEach(() => {
    if (!injector.destroyed) injector.destroy();
  });

  it('starts with Italy selected and an empty local number', () => {
    expect(component.form.getRawValue()).toEqual({
      countryCode: 'IT',
      nationalNumber: '',
    });
    expect(onChange).not.toHaveBeenCalled();
  });

  it.each([
    ['380-4535534643', 'UA', 'Ukraine', '+380', '4535534643'],
    ['39-4329348543', 'IT', 'Italy', '+39', '4329348543'],
    ['90-5321234567', 'TR', 'Türkiye', '+90', '5321234567'],
  ])(
    'loads %s into the correct country and number',
    (value, code, name, dialCode, number) => {
      component.writeValue(value);
      expect(component.form.getRawValue()).toEqual({
        countryCode: code,
        nationalNumber: number,
      });
      expect(
        component.countries().find((country) => country.code === code),
      ).toMatchObject({ name, dialCode });
      expect(onChange).not.toHaveBeenCalled();
      expect(onTouched).not.toHaveBeenCalled();
      expect(component.form.pristine).toBe(true);
      expect(component.form.untouched).toBe(true);
    },
  );

  it.each([
    ['380-4535534643', '4535534644', '380-4535534644'],
    ['39-4329348543', '4329348544', '39-4329348544'],
    ['39-0123456789', '0012345678', '39-0012345678'],
  ])(
    'emits the same string format after editing %s',
    (initial, number, expected) => {
      component.writeValue(initial);
      component.form.controls.nationalNumber.setValue(number);
      expect(onChange).toHaveBeenCalledExactlyOnceWith(expected);
      expect(onTouched).not.toHaveBeenCalled();
    },
  );

  it('updates only the dialing prefix when selecting another country', () => {
    component.writeValue('39-4329348543');
    component.form.controls.countryCode.setValue('UA');
    expect(onChange).toHaveBeenCalledExactlyOnceWith('380-4329348543');
  });

  it('preserves local formatting and splits only at the first hyphen', () => {
    component.writeValue('380-045-355-34643');
    expect(component.form.controls.nationalNumber.value).toBe('045-355-34643');
    component.form.controls.countryCode.setValue('IT');
    expect(onChange).toHaveBeenCalledExactlyOnceWith('39-045-355-34643');
  });

  it.each(['', '   '])(
    'emits an empty string when the local number is cleared to %j',
    (value) => {
      component.writeValue('380-4535534643');
      component.form.controls.nationalNumber.setValue(value);
      expect(onChange).toHaveBeenCalledExactlyOnceWith('');
    },
  );

  it('does not emit a prefix alone when selecting a country with no number', () => {
    component.form.controls.countryCode.setValue('UA');
    expect(onChange).toHaveBeenCalledExactlyOnceWith('');
  });

  it.each([null, ''])(
    'resets %j to Italy and an empty number without emitting',
    (value) => {
      component.writeValue('380-4535534643');
      component.writeValue(value);
      expect(component.form.getRawValue()).toEqual({
        countryCode: 'IT',
        nationalNumber: '',
      });
      expect(onChange).not.toHaveBeenCalled();
      expect(onTouched).not.toHaveBeenCalled();
    },
  );

  it('preserves an unknown prefix and removes its temporary option after reset', () => {
    const initialCount = component.countries().length;
    component.writeValue('123-43243245345');
    expect(
      component.countries().find((country) => country.code === '+123'),
    ).toMatchObject({ dialCode: '+123', disabled: false });
    component.form.controls.nationalNumber.setValue('43243245346');
    expect(onChange).toHaveBeenCalledExactlyOnceWith('123-43243245346');
    component.writeValue(null);
    expect(component.countries()).toHaveLength(initialCount);
    expect(
      component.countries().some((country) => country.code === '+123'),
    ).toBe(false);
  });

  it('retains the selected country when multiple countries share a dialing prefix', () => {
    component.form.controls.countryCode.setValue('US');
    onChange.mockClear();
    component.writeValue('1-2025550123');
    expect(component.form.controls.countryCode.value).toBe('US');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('disables and enables both inputs without emitting value or touched events', () => {
    component.writeValue('380-4535534643');
    component.setDisabledState(true);
    expect(component.form.controls.countryCode.disabled).toBe(true);
    expect(component.form.controls.nationalNumber.disabled).toBe(true);
    component.writeValue('39-4329348543');
    expect(component.form.disabled).toBe(true);
    component.setDisabledState(false);
    expect(component.form.controls.countryCode.enabled).toBe(true);
    expect(component.form.controls.nationalNumber.enabled).toBe(true);
    expect(component.form.getRawValue()).toEqual({
      countryCode: 'IT',
      nationalNumber: '4329348543',
    });
    expect(onChange).not.toHaveBeenCalled();
    expect(onTouched).not.toHaveBeenCalled();
  });

  it('reports touch through the registered blur callback without changing the value', () => {
    component.markTouched();
    expect(onTouched).toHaveBeenCalledOnce();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('keeps required and pattern validation under the parent form control', () => {
    const parent = new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^\d+-\d+$/)],
    });
    component.registerOnChange((value) => parent.setValue(value));
    component.registerOnTouched(() => parent.markAsTouched());
    expect(parent.hasError('required')).toBe(true);
    component.form.controls.nationalNumber.setValue('4329348543');
    expect(parent.value).toBe('39-4329348543');
    expect(parent.valid).toBe(true);
    component.form.controls.nationalNumber.setValue('invalid');
    expect(parent.hasError('pattern')).toBe(true);
    component.markTouched();
    expect(parent.touched).toBe(true);
    component.form.controls.nationalNumber.setValue('');
    expect(parent.hasError('required')).toBe(true);
  });

  it('stops emitting after destruction', () => {
    injector.destroy();
    component.form.controls.nationalNumber.setValue('4329348543');
    expect(onChange).not.toHaveBeenCalled();
  });
});
