import type { Routes } from '@angular/router';

export const templateDocumentsRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./template-documents.page').then((m) => m.TemplateDocumentsPage),
    title: 'Template Documents · Logo Portal',
  },
];
