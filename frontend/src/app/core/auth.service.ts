import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { API_URL } from './api';
import { UserProfile } from './models';

export interface AuthResponse { accessToken: string; }
export interface LoginRequest { email: string; password: string; }
export interface RegisterRequest extends LoginRequest { name: string; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly storageKey = 'fitbook-token'; // Clave para almacenar el token en localStorage
  private readonly tokenState = signal<string | null>(this.validStoredToken());
  readonly authenticated = computed(() => Boolean(this.tokenState()));
  readonly currentProfile = signal<UserProfile | null>(null);

  private validStoredToken(): string | null {
    const token = localStorage.getItem(this.storageKey);
    if (!token || this.isExpired(token)) {
      localStorage.removeItem(this.storageKey);
      return null;
    }
    return token;
  }

  private isExpired(token: string): boolean {
    try {
      const encoded = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = encoded + '='.repeat((4 - encoded.length % 4) % 4);
      const payload = JSON.parse(atob(padded));
      return typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now();
    } catch {
      return false;
    }
  }

  token(): string | null {
    const token = this.tokenState();
    if (token && this.isExpired(token)) {
      this.logout();
      return null;
    }
    return token;
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_URL}/auth/login`, request).pipe( //z
      tap(response => {
        localStorage.setItem(this.storageKey, response.accessToken);
        this.tokenState.set(response.accessToken);
      })
    );
  }

  register(request: RegisterRequest): Observable<string> {
    return this.http.post(`${API_URL}/auth/register`, request, { responseType: 'text' });
  }

  profile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${API_URL}/users/me`).pipe(
      tap(profile => this.currentProfile.set(profile))
    );
  }

  isAdmin(): boolean {
    return this.currentProfile()?.roles?.includes('ROLE_ADMIN') ?? false;
  }

  logout(): void {
    localStorage.removeItem(this.storageKey);
    this.tokenState.set(null);
    this.currentProfile.set(null);
  }
}
