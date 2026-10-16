import { Component, signal, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from './auth.service';

@Component({
  imports: [RouterOutlet, FormsModule],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('FitBook');
  protected readonly auth = inject(AuthService);
  protected mode: 'login' | 'register' = 'login';
  protected name = '';
  protected email = '';
  protected password = '';
  protected message = '';
  protected error = '';

  protected submit(): void {
    this.message = '';
    this.error = '';
    const request = { email: this.email, password: this.password };
    const operation = this.mode === 'login'
      ? this.auth.login(request)
      : this.auth.register({ ...request, name: this.name });
    operation.subscribe({
      next: response => {
        this.message = typeof response === 'string'
          ? response
          : 'Inicio de sesión correcto.';
        if (typeof response !== 'string') {
          localStorage.setItem('fitbook-token', response.accessToken);
        }
      },
      error: err => {
        this.error = err?.error?.message ?? 'No se pudo completar la operación.';
      }
    });
  }
}
