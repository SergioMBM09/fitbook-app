import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Session { accessToken: string; email: string; roles: string[]; }
export interface LoginRequest { email: string; password: string; }
export interface RegisterRequest extends LoginRequest { name: string; }

const STORAGE_KEY = 'fitbook-session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly url = `${environment.apiUrl}/auth`;

  // La sesión se restaura desde localStorage al arrancar, así sobrevive a recargar la página.
  readonly session = signal<Session | null>(this.load());
  readonly token = computed(() => this.session()?.accessToken ?? null);
  readonly isLoggedIn = computed(() => this.session() !== null);
  readonly isAdmin = computed(() => this.session()?.roles.includes('ROLE_ADMIN') ?? false);

  login(request: LoginRequest) {
    return this.http.post<Session>(`${this.url}/login`, request).pipe(tap(session => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
      this.session.set(session);
    }));
  }

  register(request: RegisterRequest) {
    return this.http.post(`${this.url}/register`, request, { responseType: 'text' });
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.session.set(null);
    this.router.navigate(['/login']);
  }

  private load(): Session | null {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    } catch {
      return null;
    }
  }
}
