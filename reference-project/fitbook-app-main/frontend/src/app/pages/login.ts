import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="card narrow">
      <h2>Iniciar sesión</h2>
      <form [formGroup]="form" (ngSubmit)="submit()">
        <label>Email
          <input type="email" formControlName="email" autocomplete="email" />
          @if (f.email.touched && f.email.invalid) { <small class="error">Ingresa un correo válido</small> }
        </label>
        <label>Contraseña
          <input type="password" formControlName="password" autocomplete="current-password" />
          @if (f.password.touched && f.password.invalid) { <small class="error">La contraseña es obligatoria</small> }
        </label>
        <button class="primary" [disabled]="form.invalid || loading()">Entrar</button>
      </form>
      <p class="muted">¿No tienes cuenta? <a routerLink="/registro">Regístrate</a></p>
    </section>
  `,
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly loading = signal(false);
  protected readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });
  protected get f() { return this.form.controls; }

  protected submit(): void {
    this.loading.set(true);
    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: () => this.loading.set(false),
    });
  }
}
