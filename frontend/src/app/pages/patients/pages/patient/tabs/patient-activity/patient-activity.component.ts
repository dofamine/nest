import {
  Component,
  DestroyRef,
  input,
  linkedSignal,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PatientModel } from '../../../../../../core/models/patient.model';
import { ACTIVITY_OPTIONS } from '../../../../config';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { DateInputComponent } from '../../../../../../shared/components/date-input/date-input.component';
import { ControlErrorPipe } from '../../../../../../shared/pipes/control-error.pipe';
import { IPatientForm } from '../../patient.component';
import { PatientSchoolComponent } from '../../components/patient-school/patient-school.component';
import { EActivity } from '@prisma-shared/enums';

@Component({
  selector: 'app-patient-activity',
  imports: [
    ReactiveFormsModule,
    InputTextModule,
    SelectModule,
    DateInputComponent,
    ControlErrorPipe,
    PatientSchoolComponent,
  ],
  templateUrl: './patient-activity.component.html',
  styleUrls: ['../patient-tab.css', './patient-activity.component.css'],
})
export class PatientActivityComponent implements OnInit {
  // Shared form and page-level operation state.
  readonly form = input.required<FormGroup<IPatientForm>>();
  readonly patient = input.required<PatientModel | null>();

  // Activity fields and draft school selection.
  readonly activityOptions = ACTIVITY_OPTIONS;
  readonly EActivity = EActivity;
  readonly selectedActivity = signal<EActivity>(EActivity.none);
  readonly selectedSchoolId = linkedSignal(
    () => this.patient()?.schoolId ?? null,
  );

  constructor(private readonly destroyRef: DestroyRef) {}

  ngOnInit(): void {
    const activity = this.form().controls.activity;

    this.selectedActivity.set(activity.value);

    activity.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => this.selectedActivity.set(value));
  }

  setSchoolLoading(loading: boolean): void {
    if (loading) {
      this.form().controls.activity.disable({ emitEvent: false });
    } else if (this.form().enabled) {
      this.form().controls.activity.enable({ emitEvent: false });
    }
  }

  updateSchool(id: string | null): void {
    this.selectedSchoolId.set(id);
    const control = this.form().controls.student.controls.schoolId;

    control.setValue(id);
    control.markAsDirty();
  }
}
