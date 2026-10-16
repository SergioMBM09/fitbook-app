import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const publicAuthRequest = request.url.endsWith('/auth/login') || request.url.endsWith('/auth/register');
  const token = auth.token();
  const outgoing = token && !publicAuthRequest
    ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : request;
  return next(outgoing).pipe(catchError((error: HttpErrorResponse) => {
    if (error.status === 401 && !publicAuthRequest) {
      auth.logout();
      void router.navigate(['/login'], { queryParams: { session: 'expired' } });
    }
    return throwError(() => error);
  }));
};
