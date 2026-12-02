import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../environments/environment';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  beforeEach(() => {
    localStorage.setItem('fitbook-session', JSON.stringify({ accessToken: 'abc', email: 'a@b.com', roles: [] }));
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()],
    });
  });
  afterEach(() => localStorage.clear());

  it('adjunta el JWT a las peticiones hacia la API', () => {
    TestBed.inject(HttpClient).get(`${environment.apiUrl}/servicios`).subscribe();
    const req = TestBed.inject(HttpTestingController).expectOne(`${environment.apiUrl}/servicios`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc');
  });

  it('no envía el JWT a otros dominios', () => {
    TestBed.inject(HttpClient).get('https://otro-sitio.com/datos').subscribe();
    const req = TestBed.inject(HttpTestingController).expectOne('https://otro-sitio.com/datos');
    expect(req.request.headers.has('Authorization')).toBe(false);
  });
});
