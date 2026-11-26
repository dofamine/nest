import { IPatientContact } from '../../../../core/models/contact.model';
import { DestroyRef, Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormArray,
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  Validators,
} from '@angular/forms';
import {
  ICreatePatientPayload,
  IPatientTreatment,
  PatientModel,
  TUpdatePatientPayload,
} from '../../../../core/models/patient.model';
import { createRequiredTextControl } from '../../../../shared/forms/required-text-control';
import {
  dateFormatValidator,
  dateRangeValidator,
} from '../../../../shared/forms/validators/dateFormatValidator';
import { DATE_LIMITS } from '@shared-validation/calendar-date-range';
import {
  IPatientForm,
  IPatientStudentForm,
  IPatientTreatmentForm,
} from './patient.component';
import { EActivity, ETreatment } from '@prisma-shared/enums';

@Injectable()
export class PatientFormService {
  readonly form: FormGroup<IPatientForm>;
  private savedPayload: ICreatePatientPayload;

  constructor(
    private readonly formBuilder: NonNullableFormBuilder,
    private readonly destroyRef: DestroyRef,
  ) {
    this.form = this.initializePatientForm();
    this.savedPayload = this.getCreatePayload();
    this.watchActivity();
  }

  resetForm(patient: PatientModel | null): void {
    const details = patient ?? new PatientModel();

    this.form.setControl(
      'treatments',
      this.getTreatmentsFormArray(details.treatments),
    );

    const currentClass = details.class;

    this.form.reset({
      ...details,
      student: {
        class: currentClass?.class ?? '',
        section: currentClass?.section ?? '',
        classDate: currentClass?.date.slice(0, 10) ?? '',
        schoolId: details.schoolId,
      },
    });
    this.savedPayload = structuredClone(this.getCreatePayload());
  }

  setSaving(saving: boolean): void {
    if (saving) {
      this.form.disable({ emitEvent: false });
      return;
    }

    this.form.enable({ emitEvent: false });
    this.updateActivityFields();
  }

  getCreatePayload(): ICreatePatientPayload {
    const values = this.form.getRawValue();
    const { schoolId, class: className, section, classDate } = values.student;
    const isStudent = values.activity === EActivity.student;

    return {
      name: values.name,
      surname: values.surname,
      fiscalCode: values.fiscalCode,
      birthday: values.birthday,
      email: values.email,
      diagnosis: values.diagnosis,
      diagnosisDate: values.diagnosisDate || null,
      treatments: values.treatments,
      treatmentNotes: values.treatmentNotes,
      activity: values.activity,
      residentAddress: values.residentAddress,
      livingAddress: values.livingAddress,
      birthPlace: values.birthPlace,
      phoneNumber: values.phoneNumber,
      notes: values.notes,
      profession:
        values.activity === EActivity.work ? values.profession || null : null,
      schoolId: isStudent ? schoolId : null,
      class:
        isStudent
          ? {
              class: className.trim(),
              section: section.trim() || null,
              date: classDate,
            }
          : null,
    };
  }

  getUpdatePayload(): TUpdatePatientPayload {
    const current = this.getCreatePayload();
    const changes: TUpdatePatientPayload = {};

    const includeChangedField = <K extends keyof ICreatePatientPayload>(
      key: K,
    ): void => {
      if (JSON.stringify(current[key]) !== JSON.stringify(this.savedPayload[key])) {
        changes[key] = current[key];
      }
    };

    (Object.keys(current) as (keyof ICreatePatientPayload)[]).forEach(
      includeChangedField,
    );

    return changes;
  }

  getTreatmentGroup(
    treatment?: IPatientTreatment,
  ): FormGroup<IPatientTreatmentForm> {
    return this.formBuilder.group({
      types: this.formBuilder.control<ETreatment[]>(
        treatment?.types ?? [],
        Validators.required,
      ),
      frequency: createRequiredTextControl(150, treatment?.frequency ?? ''),
    });
  }

  private watchActivity(): void {
    this.updateActivityFields();
    this.form.controls.activity.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.updateActivityFields());
  }

  private updateActivityFields(): void {
    if (this.form.disabled) return;

    const { activity, student, profession } = this.form.controls;
    const options = { emitEvent: false };

    if (activity.value === EActivity.student) student.enable(options);
    else student.disable(options);

    if (activity.value === EActivity.work) profession.enable(options);
    else profession.disable(options);
  }

  private initializePatientForm(): FormGroup<IPatientForm> {
    return this.formBuilder.group({
      contacts: this.formBuilder.control<IPatientContact[]>([]),
      name: createRequiredTextControl(100),
      surname: createRequiredTextControl(100),
      fiscalCode: this.getFiscalCodeControl(),
      birthday: [
        '',
        [
          Validators.required,
          dateFormatValidator,
          dateRangeValidator(DATE_LIMITS.birthday),
        ],
      ],
      email: ['', [Validators.email, Validators.maxLength(254)]],
      residentAddress: createRequiredTextControl(500),
      livingAddress: createRequiredTextControl(500),
      birthPlace: createRequiredTextControl(150),
      phoneNumber: ['', Validators.maxLength(50)],
      profession: ['', Validators.maxLength(200)],
      diagnosis: ['', Validators.maxLength(5000)],
      diagnosisDate: [
        '',
        [dateFormatValidator, dateRangeValidator(DATE_LIMITS.diagnosisDate)],
      ],
      notes: ['', Validators.maxLength(5000)],
      student: this.initializeStudentForm(),
      activity: this.formBuilder.control<EActivity>(EActivity.none),
      treatments: this.getTreatmentsFormArray(),
      treatmentNotes: ['', Validators.maxLength(5000)],
    });
  }

  private initializeStudentForm(): FormGroup<IPatientStudentForm> {
    return this.formBuilder.group({
      class: createRequiredTextControl(200),
      section: ['', Validators.maxLength(200)],
      classDate: [
        '',
        [
          Validators.required,
          dateFormatValidator,
          dateRangeValidator(DATE_LIMITS.classDate),
        ],
      ],
      schoolId: new FormControl<string | null>(null, Validators.required),
    });
  }

  private getTreatmentsFormArray(
    treatments: IPatientTreatment[] = [],
  ): FormArray<FormGroup<IPatientTreatmentForm>> {
    const validatorFn = (control: AbstractControl) => {
      const groups = control.value as IPatientTreatment[];
      const keys = groups.map(({ types, frequency }) =>
        JSON.stringify([types, frequency.trim()]),
      );

      return new Set(keys).size === keys.length
        ? null
        : { duplicateTreatment: true };
    };

    return this.formBuilder.array(
      treatments.map((treatment) => this.getTreatmentGroup(treatment)),
      validatorFn,
    );
  }

  private getFiscalCodeControl(): FormControl<string> {
    return this.formBuilder.control('', [
      Validators.required,
      Validators.pattern(/^[A-Za-z0-9]+$/),
      Validators.maxLength(32),
    ]);
  }
}
