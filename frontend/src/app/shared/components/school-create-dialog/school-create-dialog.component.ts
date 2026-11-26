import {
  Component,
  input,
  model,
  OnChanges,
  output,
  SimpleChanges,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { TextareaModule } from 'primeng/textarea';
import { ICreateSchool } from '../../../core/models/school.model';
import { createRequiredTextControl } from '../../forms/required-text-control';
import { ControlErrorPipe } from '../../pipes/control-error.pipe';
import { PhoneInputComponent } from '../../forms/phone-input/phone-input.component';
import { SCHOOL_TEXT_FIELDS } from './school-create-dialog.config';

interface ISchoolForm {
  name: FormControl<string>;
  plesso: FormControl<string>;
  address: FormControl<string>;
  number: FormControl<number | null>;
  phoneNumber: FormControl<string>;
  email: FormControl<string>;
  notes: FormControl<string>;
}

@Component({
  selector: 'app-school-create-dialog',
  imports: [
    ReactiveFormsModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    TextareaModule,
    MessageModule,
    ControlErrorPipe,
    PhoneInputComponent,
  ],
  templateUrl: './school-create-dialog.component.html',
  styleUrl: './school-create-dialog.component.css',
})
export class SchoolCreateDialogComponent implements OnChanges {
  // Dialog state and submit intent.
  readonly visible = model(false);
  readonly disabled = input(false);
  readonly saving = input(false);
  readonly error = input('');
  readonly submitted = output<Omit<ICreateSchool, 'patientId'>>();

  // Form controls and field presentation.
  readonly textFields = Object.values(SCHOOL_TEXT_FIELDS);
  readonly form: FormGroup<ISchoolForm>;

  constructor(private readonly formBuilder: NonNullableFormBuilder) {
    this.form = this.initializeForm();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['visible']?.currentValue) this.form.reset();

    if (!changes['saving']) return;

    if (this.saving()) {
      this.form.disable({ emitEvent: false });
    } else {
      this.form.enable({ emitEvent: false });
    }
  }

  submit(): void {
    if (this.disabled() || this.saving()) return;

    this.form.markAllAsTouched();
    const values = this.form.getRawValue();

    if (this.form.invalid || values.number === null) return;

    this.submitted.emit({
      number: values.number,
      name: values.name.trim(),
      plesso: values.plesso.trim(),
      address: values.address.trim(),
      phoneNumber: values.phoneNumber.trim() || null,
      email: values.email.trim().toLowerCase(),
      notes: values.notes.trim(),
    });
  }

  private initializeForm(): FormGroup<ISchoolForm> {
    const { name, plesso, address, email } = SCHOOL_TEXT_FIELDS;

    return this.formBuilder.group({
      name: createRequiredTextControl(name.maxLength),
      plesso: createRequiredTextControl(plesso.maxLength),
      address: createRequiredTextControl(address.maxLength),
      number: new FormControl<number | null>(null, [
        Validators.required,
        Validators.min(1),
        Validators.max(2147483647),
        Validators.pattern(/^\d+$/),
      ]),
      phoneNumber: ['', Validators.pattern(/^\+?\d[\d\s()-]{5,29}$/)],
      email: ['', [Validators.email, Validators.maxLength(email.maxLength)]],
      notes: ['', Validators.maxLength(5000)],
    });
  }
}
