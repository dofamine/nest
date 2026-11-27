import { DatePipe } from '@angular/common';
import { Component, computed, DestroyRef, OnInit, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  ReactiveFormsModule,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { Table, TableModule } from 'primeng/table';
import { IPatientPreview } from '../../core/models/patient.model';
import { PatientService } from '../../core/services/patient.service';
import { NotificationService } from '../../core/services/notification.service';
import { errorMessage } from '../../core/utils/error-message';
import { ACTIVITY_OPTIONS, TREATMENT_OPTIONS } from './config';
import { ActivityLabelPipe } from './pipes/activity-label.pipe';
import { TreatmentLabelPipe } from './pipes/treatment-label.pipe';
import { EActivity, ETreatment } from '@prisma-shared/enums';

@Component({
  selector: 'app-patients-page',
  imports: [
    DatePipe,
    RouterLink,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    SelectModule,
    TableModule,
    ActivityLabelPipe,
    TreatmentLabelPipe,
  ],
  templateUrl: './patients.page.html',
  styleUrl: './patients.page.css',
})
export class PatientsPage implements OnInit {
  readonly data = signal<IPatientPreview[]>([]);
  readonly treatments = TREATMENT_OPTIONS;
  readonly activities = ACTIVITY_OPTIONS;
  readonly filtersForm: FormGroup<IPatientFiltersForm>;
  readonly tablePatients = computed(() => this.getTablePatients());
  private readonly loadState = signal<'idle' | 'loading' | 'loaded' | 'error'>(
    'idle',
  );
  readonly isDataLoading = computed(() => this.loadState() === 'loading');
  readonly isDataLoadingFailed = computed(() => this.loadState() === 'error');

  constructor(
    private readonly patients: PatientService,
    private readonly notifications: NotificationService,
    private readonly formBuilder: NonNullableFormBuilder,
    private readonly destroyRef: DestroyRef,
  ) {
    this.filtersForm = this.initializePatientFilters();
  }

  ngOnInit(): void {
    void this.getPatients();
  }

  async getPatients(): Promise<void> {
    if (this.destroyRef.destroyed || this.isDataLoading()) return;
    this.loadState.set('loading');

    try {
      const patients = await this.patients.getPatients();
      if (this.destroyRef.destroyed) return;

      this.data.set(patients);
      this.loadState.set('loaded');
    } catch (error) {
      if (this.destroyRef.destroyed) return;

      this.loadState.set('error');
      this.notifications.error(errorMessage(error));
    }
  }

  protected clearFilters(table: Table): void {
    this.filtersForm.reset();
    table.clear();
  }

  private getTablePatients(): IDataRow[] {
    return this.data().map((patient) => ({
      ...patient,
      displayName: `${patient.surname} ${patient.name}`.trim(),
      treatmentTypes: [
        ...new Set(patient.treatments?.flatMap(({ types }) => types) ?? []),
      ],
    }));
  }

  private initializePatientFilters(): FormGroup<IPatientFiltersForm> {
    return this.formBuilder.group({
      search: '',
      treatment: new FormControl<ETreatment | null>(null),
      activity: new FormControl<EActivity | null>(null),
    });
  }
}

interface IPatientFiltersForm {
  search: FormControl<string>;
  treatment: FormControl<ETreatment | null>;
  activity: FormControl<EActivity | null>;
}

interface IDataRow extends IPatientPreview {
  displayName: string;
  treatmentTypes: string[];
}
