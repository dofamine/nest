import { Routes } from '@angular/router';
import { unsavedChangesGuard } from '../../core/guards/unsaved-changes.guard';
import { patientResolver } from '../../core/resolvers/patient.resolver';

export const patientsRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./patients.page').then((m) => m.PatientsPage),
    title: 'Patients · Logo Portal',
  },
  {
    path: 'new',
    loadComponent: () =>
      import('./pages/patient/patient.component').then(
        (m) => m.PatientComponent,
      ),
    resolve: { patient: patientResolver },
    canDeactivate: [unsavedChangesGuard],
    title: 'Create patient · Logo Portal',
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/patient/patient.component').then(
        (m) => m.PatientComponent,
      ),
    resolve: { patient: patientResolver },
    canDeactivate: [unsavedChangesGuard],
    title: 'Patient · Logo Portal',
  },
];
