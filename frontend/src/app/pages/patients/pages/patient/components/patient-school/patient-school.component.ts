import {
  Component,
  computed,
  input,
  OnInit,
  output,
  signal,
} from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { SelectModule } from 'primeng/select';
import {
  ICreateSchool,
  ISchool,
} from '../../../../../../core/models/school.model';
import { SchoolService } from '../../../../../../core/services/school.service';
import { errorMessage } from '../../../../../../core/utils/error-message';
import { SchoolCardComponent } from '../school-card/school-card.component';
import { SchoolCreateDialogComponent } from '../../../../../../shared/components/school-create-dialog/school-create-dialog.component';

@Component({
  selector: 'app-patient-school',
  imports: [
    ButtonModule,
    MessageModule,
    ReactiveFormsModule,
    SelectModule,
    SchoolCardComponent,
    SchoolCreateDialogComponent,
  ],
  templateUrl: './patient-school.component.html',
  styleUrl: './patient-school.component.css',
})
export class PatientSchoolComponent implements OnInit {
  // Draft selection owned by the patient form.
  readonly selectedSchoolId = input<string | null>(null);

  readonly changed = output<string | null>();
  readonly loading = output<boolean>();
  readonly error = signal('');

  // School creation dialog state.
  readonly isCreateSchoolModalShown = signal(false);
  readonly creatingSchool = signal(false);
  readonly createSchoolError = signal('');

  private readonly schoolList = signal<ISchool[] | null>(null);
  readonly options = computed(() =>
    this.schoolList()?.map((school) => ({
      id: school.id,
      displayName: `${school.name} (${school.number})`,
    })),
  );
  readonly selectedSchool = computed<ISchool | null>(() => {
    const id = this.selectedSchoolId();

    return id
      ? (this.schoolList()?.find((school) => school.id === id) ?? null)
      : null;
  });

  constructor(private readonly schools: SchoolService) {}

  ngOnInit(): void {
    void this.loadSchools();
  }

  async loadSchools(): Promise<void> {
    this.error.set('');

    try {
      const schools = await this.schools.getSchools();
      this.schoolList.set(schools);
    } catch (error) {
      this.error.set(errorMessage(error));
    }
  }

  selectSchool(id: string): void {
    const school = this.schoolList()?.find((item) => item.id === id);

    if (school) this.changed.emit(id);
  }

  onCreateNewSchool(): void {
    this.createSchoolError.set('');
    this.isCreateSchoolModalShown.set(true);
  }

  async createSchool(payload: ICreateSchool): Promise<void> {
    if (this.creatingSchool()) return;

    this.creatingSchool.set(true);
    this.loading.emit(true);

    try {
      const school = await this.schools.create(payload);
      this.isCreateSchoolModalShown.set(false);
      await this.loadSchools();
      this.changed.emit(school.id);
    } catch (error) {
      this.createSchoolError.set(errorMessage(error));
    } finally {
      this.creatingSchool.set(false);
      this.loading.emit(false);
    }
  }
}
