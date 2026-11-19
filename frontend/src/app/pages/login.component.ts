import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { errorMessage } from '../core/api';
import { LucideDumbbell, LucideEye, LucideEyeOff } from '@lucide/angular';

@Component({
  selector: 'app-login', imports: [ReactiveFormsModule, RouterLink, LucideDumbbell, LucideEye, LucideEyeOff],
  template: `
    <main class="auth-page">
      <a class="brand auth-brand" routerLink="/"><span class="brand-mark"><svg lucideDumbbell [size]="20" [strokeWidth]="2" aria-hidden="true"></svg></span><span>FitBook</span></a>
      <section class="auth-card">
        <span class="eyebrow">Bienvenido de nuevo</span><h1>Inicia sesión</h1>
        <p class="muted">Continúa organizando tus entrenamientos.</p>
        @if (sessionExpired()) { <div class="alert alert-info">Tu sesión terminó. Inicia sesión nuevamente.</div> }
        @if (registered()) { <div class="alert alert-success">Cuenta creada. Ya puedes iniciar sesión.</div> }
        @if (profileEmailUpdated()) { <div class="alert alert-info">Tu correo cambió. Inicia sesión con tu nuevo correo.</div> }
        @if (error()) { <div class="alert alert-error">{{ error() }}</div> }
        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <div class="field"><label for="email">Correo electrónico <span class="required-mark" aria-label="obligatorio">*</span></label><input id="email" type="email" formControlName="email" autocomplete="email" placeholder="tu@correo.com" [attr.aria-invalid]="invalid('email')">
            @if (invalid('email')) { <small>{{ form.controls.email.errors?.['required'] ? 'El correo electrónico es obligatorio.' : 'Ingresa un correo válido de máximo 180 caracteres.' }}</small> }</div>
          <div class="field"><label for="password">Contraseña <span class="required-mark" aria-label="obligatorio">*</span></label><div class="password-field"><input id="password" [type]="showPassword() ? 'text' : 'password'" formControlName="password" autocomplete="current-password" placeholder="Tu contraseña" [attr.aria-invalid]="invalid('password')"><button type="button" (click)="showPassword.set(!showPassword())" [attr.aria-label]="showPassword() ? 'Ocultar contraseña' : 'Mostrar contraseña'">@if (showPassword()) { <svg lucideEyeOff [size]="17" [strokeWidth]="2"></svg> } @else { <svg lucideEye [size]="17" [strokeWidth]="2"></svg> }</button></div>
            @if (invalid('password')) { <small>La contraseña es obligatoria.</small> }</div>
          <button class="button button-primary button-full" [disabled]="loading()">{{ loading() ? 'Ingresando…' : 'Iniciar sesión' }}</button>
        </form>
        <p class="auth-switch">¿Aún no tienes cuenta? <a routerLink="/register">Regístrate</a></p>
      </section>
    </main>`
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder); private readonly auth = inject(AuthService);
  private readonly router = inject(Router); private readonly route = inject(ActivatedRoute);
  readonly loading = signal(false); readonly error = signal(''); readonly showPassword = signal(false);
  readonly sessionExpired = signal(this.route.snapshot.queryParamMap.get('session') === 'expired');
  readonly profileEmailUpdated = signal(this.route.snapshot.queryParamMap.get('profile') === 'email-updated');
  readonly registered = signal(Boolean(history.state?.registered));
  readonly form = this.fb.nonNullable.group({ email: ['', [Validators.required, Validators.email, Validators.maxLength(180)]], password: ['', Validators.required] });
  invalid(name: 'email' | 'password'): boolean { const c = this.form.controls[name]; return c.invalid && (c.touched || c.dirty); }
  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true); this.error.set('');
    this.auth.login(this.form.getRawValue()).pipe(finalize(() => this.loading.set(false))).subscribe({
      next: () => void this.router.navigateByUrl(this.route.snapshot.queryParamMap.get('returnUrl') || '/app/dashboard'),
      error: e => this.error.set(errorMessage(e))
    });
  }
}
