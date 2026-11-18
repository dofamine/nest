import { inject } from '@angular/core';
import { type HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { UserService } from '../services/user.service';
import { isInvalidSession } from '../utils/is-invalid-session';

/** Expired sessions on protected requests return the user to sign in. */
export const sessionInterceptor: HttpInterceptorFn = (request, next) => {
  const users = inject(UserService);
  const router = inject(Router);

  return next(request).pipe(
    catchError((error: unknown) => {
      if (isInvalidSession(error)) {
        const wasSignedIn = users.currentUser() !== null;
        users.clearUser();

        if (wasSignedIn) {
          void router.navigate(['/login'], { queryParams: { expired: '1' } });
        }
      }
      return throwError(() => error);
    }),
  );
};
