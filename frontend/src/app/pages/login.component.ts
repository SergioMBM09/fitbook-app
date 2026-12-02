import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { errorMessage } from '../core/api';
import {
  LucideArrowLeft,
  LucideDumbbell,
  LucideEye,
  LucideEyeOff,
  LucideLockKeyhole,
  LucideMail,
} from '@lucide/angular';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    LucideArrowLeft,
    LucideDumbbell,
    LucideEye,
    LucideEyeOff,
    LucideLockKeyhole,
    LucideMail,
  ],
  template: `
    <main class="auth-screen auth-screen--login">
      <section class="auth-photo auth-photo--login" aria-label="Entrenamiento deportivo">
        <div class="auth-photo-copy">
          <p>La disciplina construye <span>resultados.</span></p>
          <small>Cada entrenamiento cuenta.</small>
        </div>
      </section>

      <section class="auth-content">
        <div class="auth-form-wrap">
          <a class="auth-logo" routerLink="/" aria-label="FitBook, volver al inicio">
            <span class="auth-logo-icon"><svg lucideDumbbell [size]="22" [strokeWidth]="2.2" aria-hidden="true"></svg></span>
            <span>Fit<span>Book</span></span>
          </a>

          <span class="auth-eyebrow">BIENVENIDO DE NUEVO</span>
          <h1>Inicia sesión.</h1>
          <p class="auth-intro">Tu próximo entrenamiento te espera.</p>

          @if (sessionExpired()) { <div class="auth-notice auth-notice--info" role="status">Tu sesión terminó. Inicia sesión nuevamente.</div> }
          @if (registered()) { <div class="auth-notice auth-notice--success" role="status">Cuenta creada. Ya puedes iniciar sesión.</div> }
          @if (profileEmailUpdated()) { <div class="auth-notice auth-notice--info" role="status">Tu correo cambió. Inicia sesión con tu nuevo correo.</div> }
          @if (error()) { <div class="auth-notice auth-notice--error" role="alert">{{ error() }}</div> }

          <form class="auth-form" [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <div class="auth-field">
              <label for="email">Correo electrónico <span aria-label="obligatorio">*</span></label>
              <div class="auth-input-wrap" [class.auth-input-invalid]="invalid('email')">
                <svg lucideMail [size]="18" [strokeWidth]="2" aria-hidden="true"></svg>
                <input id="email" type="email" formControlName="email" autocomplete="email" placeholder="tu@correo.com" [attr.aria-invalid]="invalid('email')" />
              </div>
              @if (invalid('email')) { <small class="auth-field-error">{{ form.controls.email.errors?.['required'] ? 'El correo electrónico es obligatorio.' : 'Ingresa un correo válido de máximo 180 caracteres.' }}</small> }
            </div>

            <div class="auth-field">
              <label for="password">Contraseña <span aria-label="obligatorio">*</span></label>
              <div class="auth-input-wrap auth-password-wrap" [class.auth-input-invalid]="invalid('password')">
                <svg lucideLockKeyhole [size]="18" [strokeWidth]="2" aria-hidden="true"></svg>
                <input id="password" [type]="showPassword() ? 'text' : 'password'" formControlName="password" autocomplete="current-password" placeholder="Tu contraseña" [attr.aria-invalid]="invalid('password')" />
                <button class="auth-password-toggle" type="button" (click)="showPassword.set(!showPassword())" [attr.aria-label]="showPassword() ? 'Ocultar contraseña' : 'Mostrar contraseña'">
                  @if (showPassword()) { <svg lucideEyeOff [size]="18" [strokeWidth]="2"></svg> } @else { <svg lucideEye [size]="18" [strokeWidth]="2"></svg> }
                </button>
              </div>
              @if (invalid('password')) { <small class="auth-field-error">La contraseña es obligatoria.</small> }
            </div>

            <button class="auth-submit" type="submit" [disabled]="loading()">
              @if (loading()) { <span class="auth-spinner" aria-hidden="true"></span> }
              {{ loading() ? 'Iniciando sesión…' : 'Iniciar sesión' }}
            </button>
          </form>

          <p class="auth-switch">¿Aún no tienes cuenta? <a routerLink="/register">Regístrate</a></p>
          <a class="auth-back-link" routerLink="/">
            <svg lucideArrowLeft [size]="17" [strokeWidth]="2" aria-hidden="true"></svg>
            Volver al inicio
          </a>
        </div>
      </section>
    </main>
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly loading = signal(false);
  readonly error = signal('');
  readonly showPassword = signal(false);
  readonly sessionExpired = signal(this.route.snapshot.queryParamMap.get('session') === 'expired');
  readonly profileEmailUpdated = signal(this.route.snapshot.queryParamMap.get('profile') === 'email-updated');
  readonly registered = signal(Boolean(history.state?.registered));
  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(180)]],
    password: ['', Validators.required],
  });

  invalid(name: 'email' | 'password'): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || control.dirty);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.auth.login(this.form.getRawValue()).pipe(finalize(() => this.loading.set(false))).subscribe({
      next: () => {
        this.auth.profile().subscribe({
          next: (profile) => {
            const isAdmin = profile.roles.includes('ROLE_ADMIN');
            const requestedUrl = this.route.snapshot.queryParamMap.get('returnUrl');
            const destination = isAdmin
              ? requestedUrl?.startsWith('/admin/') ? requestedUrl : '/admin/dashboard'
              : requestedUrl?.startsWith('/app/') && !requestedUrl.startsWith('/app/admin/')
                ? requestedUrl
                : '/app/dashboard';
            void this.router.navigateByUrl(destination);
          },
          error: (e) => {
            this.auth.logout();
            this.error.set(errorMessage(e));
          },
        });
      },
      error: (e) => this.error.set(errorMessage(e)),
    });
  }
}
