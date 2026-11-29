import { Routes } from '@angular/router';
import { schoolResolver } from '../../core/resolvers/school.resolver';

export const schoolsRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./schools.page').then((m) => m.SchoolsPage),
    title: 'Schools · Logo Portal',
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/school.page').then((m) => m.SchoolPage),
    resolve: { school: schoolResolver },
    title: 'School · Logo Portal',
  },
];
