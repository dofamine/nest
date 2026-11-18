import type { Routes } from '@angular/router';
import { EAuthPageMode } from '../pages/auth/config';
import { guestGuard } from '../core/guards/guest.guard';

// Authentication pages and emailed links are available to signed-out users.
const authPage = () =>
  import('../pages/auth/auth.page').then((m) => m.AuthPage);

export const publicRoutes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: authPage,
    data: { mode: EAuthPageMode.login },
    title: 'Sign in · Logo Portal',
  },
  {
    path: 'invite/:invitationId',
    canActivate: [guestGuard],
    loadComponent: authPage,
    data: { mode: EAuthPageMode.register },
    title: 'Accept invitation · Logo Portal',
  },
  {
    path: 'forgot-password',
    canActivate: [guestGuard],
    loadComponent: authPage,
    data: { mode: EAuthPageMode.forgot },
    title: 'Recover access · Logo Portal',
  },
  {
    path: 'reset-password',
    canActivate: [guestGuard],
    loadComponent: authPage,
    data: { mode: EAuthPageMode.reset },
    title: 'Reset password · Logo Portal',
  },
];
