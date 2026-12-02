import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';

function messageOf(err: HttpErrorResponse): string {
  if (err.status === 0) return 'No se pudo conectar con el servidor.';
  let body = err.error;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = null; }
  }
  const detail = body?.details ? Object.values(body.details)[0] : null;
  return (detail ?? body?.message ?? 'No se pudo completar la operación.') as string;
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const toast = inject(ToastService);
  const token = auth.token();
  const request = token && req.url.startsWith(environment.apiUrl)
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(request).pipe(catchError((err: HttpErrorResponse) => {
    if (err.status === 401 && token) {
      auth.logout();
      toast.error('Tu sesión expiró. Inicia sesión nuevamente.');
    } else {
      toast.error(messageOf(err));
    }
    return throwError(() => err);
  }));
};
