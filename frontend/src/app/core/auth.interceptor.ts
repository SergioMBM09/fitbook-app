import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';
import { API_URL } from './api';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const isApiRequest = request.url.startsWith(API_URL);
  const publicAuthRequest = request.url.endsWith('/auth/login') || request.url.endsWith('/auth/register');
  const token = isApiRequest ? auth.token() : null;
  const outgoing = token && !publicAuthRequest
    ? request.clone({ setHeaders: { Authorization: 'Bearer ' + token } })
    : request;
  return next(outgoing).pipe(catchError((error: HttpErrorResponse) => {
    if (error.status === 401 && isApiRequest && !publicAuthRequest) {
      auth.logout();
      void router.navigate(['/login'], { queryParams: { session: 'expired' } });
    }
    return throwError(() => error);
  }));
};
