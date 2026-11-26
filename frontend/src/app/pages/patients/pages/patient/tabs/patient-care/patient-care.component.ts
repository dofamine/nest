import { Component, input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TextareaModule } from 'primeng/textarea';
import { DateInputComponent } from '../../../../../../shared/components/date-input/date-input.component';
import { ControlErrorPipe } from '../../../../../../shared/pipes/control-error.pipe';
import { PatientTreatmentsComponent } from '../../components/patient-treatments/patient-treatments.component';
import { PatientFormService } from '../../patient-form.service';
import { MAX_TREATMENT_GROUPS } from '../../../../config';
import { IPatientForm } from '../../patient.component';

@Component({
  selector: 'app-patient-care',
  imports: [
    ReactiveFormsModule,
    TextareaModule,
    DateInputComponent,
    ControlErrorPipe,
    PatientTreatmentsComponent,
  ],
  templateUrl: './patient-care.component.html',
  styleUrls: ['../patient-tab.css', './patient-care.component.css'],
})
export class PatientCareComponent {
  readonly form = input.required<FormGroup<IPatientForm>>();

  constructor(private readonly patientForm: PatientFormService) {}

  addTreatment(): void {
    const treatments = this.form().controls.treatments;
    if (treatments.disabled || treatments.length >= MAX_TREATMENT_GROUPS)
      return;
    treatments.markAsDirty();
    treatments.push(this.patientForm.getTreatmentGroup());
  }

  removeTreatment(index: number): void {
    const treatments = this.form().controls.treatments;
    if (treatments.disabled) return;
    treatments.markAsDirty();
    treatments.removeAt(index);
  }
}
