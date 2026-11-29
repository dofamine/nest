import { Routes } from '@angular/router';
export const schoolsRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./schools.page').then((m) => m.SchoolsPage),
    title: 'Schools · Logo Portal',
  },
  { path: ':id', redirectTo: '', pathMatch: 'full' },
];
