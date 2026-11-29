import { DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { map } from 'rxjs';
import {
  ICreateSchool,
  ISchoolDetails,
} from '../../../core/models/school.model';
import { SchoolService } from '../../../core/services/school.service';
import { errorMessage } from '../../../core/utils/error-message';
import { SchoolCreateDialogComponent } from '../../../shared/components/school-create-dialog/school-create-dialog.component';
import { TelHrefPipe } from '../../../shared/pipes/tel-href-pipe';

@Component({
  selector: 'app-school-page',
  imports: [
    ButtonModule,
    DatePipe,
    RouterLink,
    SchoolCreateDialogComponent,
    TelHrefPipe,
  ],
  templateUrl: './school.page.html',
  styleUrl: '../schools.page.css',
})
export class SchoolPage {
  // School creation dialog state.
  readonly createSchoolVisible = signal(false);
  readonly creatingSchool = signal(false);
  readonly createSchoolError = signal('');

  private readonly route = inject(ActivatedRoute);
  readonly school = toSignal(
    this.route.data.pipe(map((data) => data['school'] as ISchoolDetails)),
    {
      initialValue: this.route.snapshot.data['school'] as ISchoolDetails,
    },
  );
  private readonly router = inject(Router);

  constructor(
    private readonly schools: SchoolService,
    private readonly destroyRef: DestroyRef,
  ) {}

  openCreateSchool(): void {
    this.createSchoolError.set('');
    this.createSchoolVisible.set(true);
  }

  async createSchool(payload: ICreateSchool): Promise<void> {
    if (this.creatingSchool()) return;

    this.creatingSchool.set(true);
    this.createSchoolError.set('');

    try {
      const school = await this.schools.create(payload);
      if (this.destroyRef.destroyed) return;

      this.createSchoolVisible.set(false);
      void this.router.navigate(['/schools', school.id]);
    } catch (error) {
      this.createSchoolError.set(errorMessage(error));
    } finally {
      this.creatingSchool.set(false);
    }
  }
}
