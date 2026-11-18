import '@angular/compiler';
import {
  createEnvironmentInjector,
  type EnvironmentInjector,
  runInInjectionContext,
  signal,
} from '@angular/core';
import {
  HttpClient,
  HttpErrorResponse,
  HttpRequest,
} from '@angular/common/http';
import {
  type ActivatedRouteSnapshot,
  Router,
  type RouterStateSnapshot,
} from '@angular/router';
import { firstValueFrom, of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { authGuard } from '../src/app/core/guards/auth.guard';
import { guestGuard } from '../src/app/core/guards/guest.guard';
import { adminGuard } from '../src/app/core/guards/admin.guard';
import { sessionInterceptor } from '../src/app/core/interceptors/session.interceptor';
import { UserService } from '../src/app/core/services/user.service';
import { publicRoutes } from '../src/app/routes/public.routes';
import { privateRoutes } from '../src/app/routes/private.routes';

describe('frontend access boundaries', () => {
  it('stores the loaded user in UserService and clears it on logout or session expiry', async () => {
    const user = { id: 'user-1', role: 'therapist' };
    const get = vi.fn().mockReturnValue(of(user));
    const users = new UserService({ get } as unknown as HttpClient);

    expect(users.currentUser()).toBeNull();
    await users.loadUser();
    expect(users.currentUser()).toMatchObject(user);
    users.clearUser();
    expect(users.currentUser()).toBeNull();

    await users.loadUser();
    get.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 401, error: { code: 'SESSION_INVALID' } })),
    );
    expect(await users.loadUser()).toBeNull();
    expect(users.currentUser()).toBeNull();
  });

  it.each([401, 500, 0])('preserves the current user on unrelated session lookup errors (%s)', async (status) => {
    const get = vi.fn().mockReturnValue(of({ id: 'user-1' }));
    const users = new UserService({ get } as unknown as HttpClient);
    await users.loadUser();
    const currentUser = users.currentUser();
    const error = new HttpErrorResponse({ status });
    get.mockReturnValue(throwError(() => error));

    await expect(users.loadUser()).rejects.toBe(error);
    expect(users.currentUser()).toBe(currentUser);
  });

  it.each(['admin', 'therapist', null])(
    'limits Users navigation to admins (role: %s)',
    (role) => {
      const createUrlTree = vi.fn().mockReturnValue('dashboard-redirect');
      const injector = createEnvironmentInjector(
        [
          {
            provide: UserService,
            useValue: { currentUser: () => (role ? { role } : null) },
          },
          { provide: Router, useValue: { createUrlTree } },
        ],
        null as unknown as EnvironmentInjector,
      );
      try {
        const result = runInInjectionContext(injector, () =>
          adminGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
        );
        expect(result).toBe(role === 'admin' ? true : 'dashboard-redirect');
        expect(
          privateRoutes[0].children?.find((route) => route.path === 'users')
            ?.canActivate,
        ).toEqual([adminGuard]);
      } finally {
        injector.destroy();
      }
    },
  );
  it('restricts authentication pages to guests and protects all private children', () => {
    expect(publicRoutes.map((route) => route.path)).toEqual([
      'login',
      'invite/:invitationId',
      'forgot-password',
      'reset-password',
    ]);
    for (const route of publicRoutes) {
      expect(route.canActivate).toEqual([guestGuard]);
    }
    expect(privateRoutes[0].canActivateChild).toEqual([authGuard]);
  });

  it.each(['cached', 'restored', 'guest', 'unavailable'])(
    'checks guest navigation with a %s session',
    async (state) => {
      const user = { id: 'user-1', role: 'therapist' };
      const loadUser =
        state === 'unavailable'
          ? vi.fn().mockRejectedValue(new Error('Unavailable'))
          : vi.fn().mockResolvedValue(state === 'restored' ? user : null);
      const createUrlTree = vi.fn().mockReturnValue('dashboard-redirect');
      const injector = createEnvironmentInjector(
        [
          {
            provide: UserService,
            useValue: {
              currentUser: () => (state === 'cached' ? user : null),
              loadUser,
            },
          },
          { provide: Router, useValue: { createUrlTree } },
        ],
        null as unknown as EnvironmentInjector,
      );
      try {
        const result = await runInInjectionContext(injector, () =>
          guestGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
        );
        const signedIn = state === 'cached' || state === 'restored';
        expect(result).toBe(signedIn ? 'dashboard-redirect' : true);
        expect(loadUser).toHaveBeenCalledTimes(state === 'cached' ? 0 : 1);
        if (signedIn) expect(createUrlTree).toHaveBeenCalledWith(['/']);
        else expect(createUrlTree).not.toHaveBeenCalled();
      } finally {
        injector.destroy();
      }
    },
  );

  it.each([true, false])(
    'restores a session before allowing private navigation (signed in: %s)',
    async (signedIn) => {
      const user = { id: 'user-1', role: 'therapist' };
      const loadUser = vi.fn().mockResolvedValue(signedIn ? user : null);
      const injector = createEnvironmentInjector(
        [
          { provide: UserService, useValue: { currentUser: () => null, loadUser } },
          {
            provide: Router,
            useValue: { createUrlTree: () => 'login-redirect' },
          },
        ],
        null as unknown as EnvironmentInjector,
      );
      try {
        const result = await runInInjectionContext(injector, () =>
          authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
        );
        expect(loadUser).toHaveBeenCalledOnce();
        expect(result).toBe(signedIn ? true : 'login-redirect');
      } finally {
        injector.destroy();
      }
    },
  );

  it.each([
    ['/user/invite', 401, 'SESSION_INVALID', true],
    ['/user/user-1/profile', 401, 'SESSION_INVALID', true],
    ['/admin/users', 401, 'SESSION_INVALID', true],
    ['/user/login', 401, 'INVALID_CREDENTIALS', false],
    ['/user/invite', 401, undefined, false],
    ['/user/invite', 403, 'SESSION_INVALID', false],
  ])(
    'handles %s status %s without confusing authentication and authorization',
    async (url, status, code, shouldRedirect) => {
      const user = signal<unknown>({ id: 'user-1' });
      const navigate = vi.fn().mockResolvedValue(true);
      const injector = createEnvironmentInjector(
        [
          {
            provide: UserService,
            useValue: {
              currentUser: user.asReadonly(),
              clearUser: () => user.set(null),
            },
          },
          { provide: Router, useValue: { navigate } },
        ],
        null as unknown as EnvironmentInjector,
      );
      const error = new HttpErrorResponse({ status, error: { code } });
      try {
        const response = runInInjectionContext(injector, () =>
          sessionInterceptor(new HttpRequest('GET', url), () =>
            throwError(() => error),
          ),
        );
        await expect(firstValueFrom(response)).rejects.toBe(error);
        expect(navigate).toHaveBeenCalledTimes(shouldRedirect ? 1 : 0);
        expect(user() === null).toBe(shouldRedirect);
      } finally {
        injector.destroy();
      }
    },
  );
});
