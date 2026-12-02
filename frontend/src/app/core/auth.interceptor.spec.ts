import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { Observable } from 'rxjs';
import { API_URL } from './api';
import { authGuard, adminGuard } from './auth.guard';
import { AuthService } from './auth.service';
import { authInterceptor } from './auth.interceptor';

function futureToken(): string {
  const payload = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }))
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  return `header.${payload}.signature`;
}

describe('JWT interceptor and route guards', () => {
  let http: HttpClient;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    localStorage.setItem('fitbook-token', futureToken());
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'login', children: [] },
          { path: 'app/dashboard', children: [] },
        ]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
    localStorage.clear();
  });

  it('adds the bearer token to API requests', () => {
    http.get(`${API_URL}/dashboard`).subscribe();
    const request = httpTesting.expectOne(`${API_URL}/dashboard`);
    expect(request.request.headers.get('Authorization')).toBe(`Bearer ${localStorage.getItem('fitbook-token')}`);
    request.flush({});
  });

  it('does not send the bearer token to non-API origins', () => {
    http.get('https://static.example.invalid/resource').subscribe();
    const request = httpTesting.expectOne('https://static.example.invalid/resource');
    expect(request.request.headers.has('Authorization')).toBe(false);
    request.flush({});
  });

  it('clears the session after an unauthorized API response', () => {
    let responseError: unknown;
    http.get(`${API_URL}/dashboard`).subscribe({ error: error => responseError = error });
    httpTesting.expectOne(`${API_URL}/dashboard`).flush(
      { message: 'Unauthorized' },
      { status: 401, statusText: 'Unauthorized' },
    );
    expect(responseError).toBeTruthy();
    expect(TestBed.inject(AuthService).authenticated()).toBe(false);
  });

  it('allows authenticated navigation and redirects guests to login', () => {
    const state = { url: '/app/dashboard' } as import('@angular/router').RouterStateSnapshot;
    const authenticated = TestBed.runInInjectionContext(() =>
      authGuard({} as import('@angular/router').ActivatedRouteSnapshot, state));
    expect(authenticated).toBe(true);

    TestBed.inject(AuthService).logout();
    const guest = TestBed.runInInjectionContext(() =>
      authGuard({} as import('@angular/router').ActivatedRouteSnapshot, state));
    expect(guest).toBeInstanceOf(UrlTree);
    expect(TestBed.inject(Router).serializeUrl(guest as UrlTree)).toContain('/login');
  });

  it('routes a non-admin away from the admin panel', () => {
    let guardResult: import('@angular/router').GuardResult | undefined;
    const guard = TestBed.runInInjectionContext(() =>
      adminGuard({} as import('@angular/router').ActivatedRouteSnapshot, {} as import('@angular/router').RouterStateSnapshot));
    expect(guard).toBeInstanceOf(Observable);
    if (!(guard instanceof Observable)) return;
    guard.subscribe(result => guardResult = result);

    const profileRequest = httpTesting.expectOne(`${API_URL}/users/me`);
    profileRequest.flush({ id: 1, name: 'Cliente', email: 'cliente@fitbook.test', roles: ['ROLE_CLIENTE'] });
    expect(guardResult).toBeInstanceOf(UrlTree);
    expect(TestBed.inject(Router).serializeUrl(guardResult as UrlTree)).toContain('/app/dashboard');
  });
});
