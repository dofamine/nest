import { Component, input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { ControlErrorPipe } from '../../../../../../shared/pipes/control-error.pipe';
import { DateInputComponent } from '../../../../../../shared/components/date-input/date-input.component';
import { PhoneInputComponent } from '../../../../../../shared/components/phone-input/phone-input.component';
import { IPatientForm } from '../../patient.component';

@Component({
  selector: 'app-patient-personal',
  imports: [
    ReactiveFormsModule,
    InputTextModule,
    TextareaModule,
    ControlErrorPipe,
    DateInputComponent,
    PhoneInputComponent,
  ],
  templateUrl: './patient-personal.component.html',
  styleUrls: ['../patient-tab.css', './patient-personal.component.css'],
})
export class PatientPersonalComponent {
  readonly form = input.required<FormGroup<IPatientForm>>();
}
