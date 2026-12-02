import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { adminGuard, authGuard } from './core/auth.guard';
import { AuthService } from './core/auth.service';

const SESSION = JSON.stringify({ accessToken: 't', email: 'ana@fitbook.com', roles: ['ROLE_CLIENTE'] });

describe('FitBook', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient()] });
  });

  it('renderiza la barra de navegación', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('.brand')?.textContent).toContain('FitBook');
  });

  it('restaura la sesión desde localStorage al arrancar', () => {
    localStorage.setItem('fitbook-session', SESSION);
    const auth = TestBed.inject(AuthService);
    expect(auth.isLoggedIn()).toBe(true);
    expect(auth.isAdmin()).toBe(false);
  });

  it('authGuard redirige a /login sin sesión', () => {
    const result = TestBed.runInInjectionContext(() => authGuard({} as never, {} as never));
    expect(TestBed.inject(Router).serializeUrl(result as never)).toBe('/login');
  });

  it('adminGuard bloquea a un cliente', () => {
    localStorage.setItem('fitbook-session', SESSION);
    const result = TestBed.runInInjectionContext(() => adminGuard({} as never, {} as never));
    expect(TestBed.inject(Router).serializeUrl(result as never)).toBe('/dashboard');
  });
});
