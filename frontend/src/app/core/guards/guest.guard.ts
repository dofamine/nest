import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { UserService } from '../services/user.service';

export const guestGuard: CanActivateFn = async () => {
  const users = inject(UserService);
  const router = inject(Router);

  try {
    const user = users.currentUser() ?? (await users.loadUser());
    return user ? router.createUrlTree(['/']) : true;
  } catch {
    // Keep sign-in and recovery accessible when session lookup is unavailable.
    return true;
  }
};
