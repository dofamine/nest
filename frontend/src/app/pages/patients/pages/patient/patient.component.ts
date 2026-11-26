import { DatePipe } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  computed,
  DestroyRef,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormArray, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TabsModule } from 'primeng/tabs';
import { TooltipModule } from 'primeng/tooltip';
import { PatientModel } from '../../../../core/models/patient.model';
import { IUnsavedChangesPage } from '../../../../core/guards/unsaved-changes.guard';
import { PatientService } from '../../../../core/services/patient.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { UnsavedChangesService } from '../../../../core/services/unsaved-changes.service';
import { errorMessage } from '../../../../core/utils/error-message';
import { UnsavedChangesDirective } from '../../../../shared/directives/unsaved-changes.directive';
import { PatientFormService } from './patient-form.service';
import { PatientPersonalComponent } from './tabs/patient-personal/patient-personal.component';
import { PatientCareComponent } from './tabs/patient-care/patient-care.component';
import { PatientActivityComponent } from './tabs/patient-activity/patient-activity.component';
import { PatientContactsComponent } from './tabs/patient-contacts/patient-contacts.component';
import { IPatientContact } from '../../../../core/models/contact.model';
import { EActivity, ETreatment } from '@prisma-shared/enums';

@Component({
  selector: 'app-patient',
  providers: [UnsavedChangesService, PatientFormService],
  imports: [
    DatePipe,
    ButtonModule,
    TabsModule,
    TooltipModule,
    UnsavedChangesDirective,
    PatientPersonalComponent,
    PatientCareComponent,
    PatientActivityComponent,
    PatientContactsComponent,
  ],
  templateUrl: './patient.component.html',
  styleUrl: './patient.component.css',
})
export class PatientComponent implements OnInit, IUnsavedChangesPage {
  // Patient draft and operations that block saving or navigation.
  readonly form: FormGroup<IPatientForm>;
  readonly patient = signal<PatientModel | null>(null);
  readonly saving = signal(false);

  // Page header and tab navigation.
  readonly isNewPatient = computed(() => this.patient() === null);
  readonly saveLabel = computed(() => this.getSaveLabel());
  readonly title = computed(() => this.getTitle());
  readonly activeTab = signal<string | number | undefined>('personal'); // tab names move to enum

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly patients: PatientService,
    private readonly notifications: NotificationService,
    private readonly patientFormService: PatientFormService,
    private readonly changeDetector: ChangeDetectorRef,
    private readonly destroyRef: DestroyRef,
    private readonly unsavedChanges: UnsavedChangesService,
  ) {
    this.form = patientFormService.form;
  }

  get canBeSaved(): boolean {
    return this.form.dirty && this.form.valid && !this.saving();
  }

  ngOnInit(): void {
    //TODO: check if needed
    this.form.events
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.changeDetector.markForCheck());

    this.route.data
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => {
        this.setPatient(data['patient'] as PatientModel | null);
        this.activeTab.set('personal');
      });
  }

  openTab(tab?: string | number): void {
    this.activeTab.set(tab);
  }

  async onSave(): Promise<void> {
    if (!this.canBeSaved) return;

    const currentPatient = this.patient();
    let savedPatient: PatientModel | null = null;

    this.saving.set(true);
    this.patientFormService.setSaving(true);

    try {
      savedPatient = await this.savePatient(currentPatient);
      if (!savedPatient) return;

      this.setPatient(savedPatient);
      this.notifications.success(
        currentPatient ? 'Patient changes saved.' : 'Patient created.',
      );
    } catch (error) {
      this.notifications.error(errorMessage(error));
    } finally {
      this.patientFormService.setSaving(false);
      this.saving.set(false);
    }

    if (savedPatient && !currentPatient) {
      await this.router.navigate(['/patients', savedPatient.id], {
        replaceUrl: true,
      });
    }
  }

  canLeave(): boolean | Promise<boolean> {
    return this.unsavedChanges.canLeave(this.form.dirty, this.saving());
  }

  private savePatient(
    patient: PatientModel | null,
  ): Promise<PatientModel | null> {
    if (!patient) {
      return this.patients.createPatient(
        this.patientFormService.getCreatePayload(),
      );
    }

    const changes = this.patientFormService.getUpdatePayload();

    if (Object.keys(changes).length === 0) {
      this.form.markAsPristine();
      return Promise.resolve(null);
    }

    return this.patients.updatePatient(patient.id, changes);
  }

  private setPatient(patient: PatientModel | null): void {
    this.patient.set(patient);
    this.patientFormService.resetForm(patient);
  }

  private getSaveLabel(): string {
    return this.isNewPatient() ? 'Create patient' : 'Save changes';
  }

  private getTitle(): string {
    const patient = this.patient();

    return patient
      ? `${patient.name} ${patient.surname}`
      : 'Create new patient';
  }
}

export interface IPatientForm {
  contacts: FormControl<IPatientContact[]>;
  name: FormControl<string>;
  surname: FormControl<string>;
  fiscalCode: FormControl<string>;
  birthday: FormControl<string>;
  email: FormControl<string>;
  residentAddress: FormControl<string>;
  livingAddress: FormControl<string>;
  birthPlace: FormControl<string>;
  phoneNumber: FormControl<string>;
  activity: FormControl<EActivity>;
  student: FormGroup<IPatientStudentForm>;
  profession: FormControl<string>;
  diagnosis: FormControl<string>;
  diagnosisDate: FormControl<string>;
  treatments: FormArray<FormGroup<IPatientTreatmentForm>>;
  treatmentNotes: FormControl<string>;
  notes: FormControl<string>;
}

export interface IPatientStudentForm {
  class: FormControl<string>;
  section: FormControl<string>;
  classDate: FormControl<string>;
  schoolId: FormControl<string | null>;
}

export interface IPatientTreatmentForm {
  types: FormControl<ETreatment[]>;
  frequency: FormControl<string>;
}
