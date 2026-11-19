import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { map } from 'rxjs';

export const authGuard: CanActivateFn = (_, state) => {
  const auth = inject(AuthService);
  return auth.authenticated() || inject(Router).createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url }
  });
};

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.authenticated()) return router.createUrlTree(['/login']);
  return auth.profile().pipe(map(profile =>
    profile.roles.includes('ROLE_ADMIN')
      ? true
      : router.createUrlTree(['/app/dashboard'])
  ));
};

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return !auth.authenticated() || inject(Router).createUrlTree(['/app/dashboard']);
};
