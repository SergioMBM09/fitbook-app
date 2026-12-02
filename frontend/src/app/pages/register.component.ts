import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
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
  LucideUserRound,
} from '@lucide/angular';

function passwordsMatch(control: AbstractControl): ValidationErrors | null {
  return control.get('password')?.value === control.get('confirmPassword')?.value
    ? null
    : { passwordMismatch: true };
}

@Component({
  selector: 'app-register',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    LucideArrowLeft,
    LucideDumbbell,
    LucideEye,
    LucideEyeOff,
    LucideLockKeyhole,
    LucideMail,
    LucideUserRound,
  ],
  template: `
    <main class="auth-screen auth-screen--register">
      <section class="auth-content">
        <div class="auth-form-wrap">
          <a class="auth-logo" routerLink="/" aria-label="FitBook, volver al inicio">
            <span class="auth-logo-icon"><svg lucideDumbbell [size]="22" [strokeWidth]="2.2" aria-hidden="true"></svg></span>
            <span>Fit<span>Book</span></span>
          </a>

          <span class="auth-eyebrow">TU CAMBIO COMIENZA HOY</span>
          <h1>Crea tu cuenta.</h1>
          <p class="auth-intro">Construye una mejor versión de ti.</p>

          @if (error()) { <div class="auth-notice auth-notice--error" role="alert">{{ error() }}</div> }

          <form class="auth-form auth-form--register" [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <div class="auth-field">
              <label for="name">Nombre completo <span aria-label="obligatorio">*</span></label>
              <div class="auth-input-wrap" [class.auth-input-invalid]="invalid('name')">
                <svg lucideUserRound [size]="18" [strokeWidth]="2" aria-hidden="true"></svg>
                <input id="name" formControlName="name" autocomplete="name" placeholder="Tu nombre completo" [attr.aria-invalid]="invalid('name')" />
              </div>
              @if (invalid('name')) { <small class="auth-field-error">{{ form.controls.name.errors?.['required'] ? 'El nombre es obligatorio.' : 'El nombre no puede superar 100 caracteres.' }}</small> }
            </div>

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
                <input id="password" [type]="showPassword() ? 'text' : 'password'" formControlName="password" autocomplete="new-password" placeholder="Mínimo 8 caracteres" [attr.aria-invalid]="invalid('password')" />
                <button class="auth-password-toggle" type="button" (click)="showPassword.set(!showPassword())" [attr.aria-label]="showPassword() ? 'Ocultar contraseña' : 'Mostrar contraseña'">
                  @if (showPassword()) { <svg lucideEyeOff [size]="18" [strokeWidth]="2"></svg> } @else { <svg lucideEye [size]="18" [strokeWidth]="2"></svg> }
                </button>
              </div>
              @if (invalid('password')) { <small class="auth-field-error">Usa entre 8 y 100 caracteres.</small> }
            </div>

            <div class="auth-field">
              <label for="confirm">Confirmar contraseña <span aria-label="obligatorio">*</span></label>
              <div class="auth-input-wrap auth-password-wrap" [class.auth-input-invalid]="invalid('confirmPassword') || (form.hasError('passwordMismatch') && form.controls.confirmPassword.touched)">
                <svg lucideLockKeyhole [size]="18" [strokeWidth]="2" aria-hidden="true"></svg>
                <input id="confirm" [type]="showConfirmPassword() ? 'text' : 'password'" formControlName="confirmPassword" autocomplete="new-password" placeholder="Repite tu contraseña" [attr.aria-invalid]="invalid('confirmPassword') || (form.hasError('passwordMismatch') && form.controls.confirmPassword.touched)" />
                <button class="auth-password-toggle" type="button" (click)="showConfirmPassword.set(!showConfirmPassword())" [attr.aria-label]="showConfirmPassword() ? 'Ocultar confirmación de contraseña' : 'Mostrar confirmación de contraseña'">
                  @if (showConfirmPassword()) { <svg lucideEyeOff [size]="18" [strokeWidth]="2"></svg> } @else { <svg lucideEye [size]="18" [strokeWidth]="2"></svg> }
                </button>
              </div>
              @if (form.hasError('passwordMismatch') && form.controls.confirmPassword.touched) { <small class="auth-field-error">Las contraseñas no coinciden.</small> }
              @else if (form.controls.confirmPassword.touched && form.controls.confirmPassword.hasError('required')) { <small class="auth-field-error">Confirma tu contraseña.</small> }
            </div>

            <button class="auth-submit" type="submit" [disabled]="loading()">
              @if (loading()) { <span class="auth-spinner" aria-hidden="true"></span> }
              {{ loading() ? 'Creando cuenta…' : 'Crear cuenta' }}
            </button>
          </form>

          <p class="auth-switch">¿Ya tienes cuenta? <a routerLink="/login">Inicia sesión</a></p>
          <a class="auth-back-link" routerLink="/">
            <svg lucideArrowLeft [size]="17" [strokeWidth]="2" aria-hidden="true"></svg>
            Volver al inicio
          </a>
        </div>
      </section>

      <section class="auth-photo auth-photo--register" aria-label="Entrenamiento deportivo">
        <div class="auth-photo-copy">
          <p>Supera tus límites.<br><span>Empieza hoy.</span></p>
          <small>Tu progreso comienza con una decisión.</small>
        </div>
      </section>
    </main>
  `,
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly loading = signal(false);
  readonly error = signal('');
  readonly showPassword = signal(false);
  readonly showConfirmPassword = signal(false);
  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(180)]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(100)]],
    confirmPassword: ['', Validators.required],
  }, { validators: passwordsMatch });

  invalid(name: 'name' | 'email' | 'password' | 'confirmPassword'): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { name, email, password } = this.form.getRawValue();
    this.loading.set(true);
    this.error.set('');
    this.auth.register({ name, email, password }).pipe(finalize(() => this.loading.set(false))).subscribe({
      next: () => void this.router.navigate(['/login'], { state: { registered: true } }),
      error: (e) => this.error.set(errorMessage(e)),
    });
  }
}
