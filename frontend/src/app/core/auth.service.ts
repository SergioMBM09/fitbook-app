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
  private readonly storageKey = 'fitbook-token';
  private readonly tokenState = signal<string | null>(localStorage.getItem(this.storageKey));
  readonly authenticated = computed(() => Boolean(this.tokenState()));

  token(): string | null { return this.tokenState(); }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_URL}/auth/login`, request).pipe(
      tap(response => {
        localStorage.setItem(this.storageKey, response.accessToken);
        this.tokenState.set(response.accessToken);
      })
    );
  }

  register(request: RegisterRequest): Observable<string> {
    return this.http.post(`${API_URL}/auth/register`, request, { responseType: 'text' });
  }

  profile(): Observable<UserProfile> { return this.http.get<UserProfile>(`${API_URL}/users/me`); }

  logout(): void {
    localStorage.removeItem(this.storageKey);
    this.tokenState.set(null);
  }
}
