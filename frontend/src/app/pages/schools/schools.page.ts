import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnDestroy, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { Table, TableModule } from 'primeng/table';
import { ICreateSchool, ISchool } from '../../core/models/school.model';
import { SchoolService } from '../../core/services/school.service';
import { errorMessage } from '../../core/utils/error-message';
import { SchoolCreateDialogComponent } from '../../shared/components/school-create-dialog/school-create-dialog.component';
import { UserContactsComponent } from '../../shared/components/user-contacts/user-contacts.component';

@Component({
  selector: 'app-schools-page',
  imports: [
    DatePipe,
    RouterLink,
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    MessageModule,
    SchoolCreateDialogComponent,
    UserContactsComponent,
  ],
  templateUrl: './schools.page.html',
  styleUrls: ['./schools.page.css', '../../shared/styles/directory-table.css'],
})
export class SchoolsPage implements OnDestroy {
  readonly items = signal<ISchool[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');

  // School creation dialog state.
  readonly createSchoolVisible = signal(false);
  readonly creatingSchool = signal(false);
  readonly createSchoolError = signal('');

  readonly filtersForm = new FormGroup({
    search: new FormControl('', { nonNullable: true }),
    identity: new FormControl('', { nonNullable: true }),
    number: new FormControl('', { nonNullable: true }),
    notes: new FormControl('', { nonNullable: true }),
  });
  readonly tableItems = computed(() =>
    this.items().map((item) => ({
      ...item,
      displayName: item.name,
      identitySearch: `${item.name} ${item.email}`,
      numberSearch: String(item.number),
      createdAtSort: Date.parse(item.createdAt),
    })),
  );
  private readonly schools = inject(SchoolService);
  private readonly router = inject(Router);
  private destroyed = false;

  constructor() {
    void this.getSchools();
  }

  async getSchools(): Promise<void> {
    if (this.loading()) return;
    this.loading.set(true);
    this.error.set('');
    try {
      const schools = await this.schools.getSchools();
      if (!this.destroyed) this.items.set(schools);
    } catch (error) {
      if (!this.destroyed) this.error.set(errorMessage(error));
    } finally {
      if (!this.destroyed) this.loading.set(false);
    }
  }

  clearFilters(table: Table): void {
    this.filtersForm.reset();
    table.clear();
  }

  openCreateSchool(): void {
    this.createSchoolError.set('');
    this.createSchoolVisible.set(true);
  }

  async createSchool(payload: ICreateSchool): Promise<void> {
    if (this.loading() || this.creatingSchool()) return;

    this.creatingSchool.set(true);
    this.createSchoolError.set('');

    try {
      const school = await this.schools.create(payload);
      if (this.destroyed) return;

      this.createSchoolVisible.set(false);
      void this.router.navigate(['/schools', school.id]);
    } catch (error) {
      this.createSchoolError.set(errorMessage(error));
    } finally {
      this.creatingSchool.set(false);
    }
  }

  ngOnDestroy(): void {
    this.destroyed = true;
  }
}
