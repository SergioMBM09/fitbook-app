import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { errorMessage } from '../core/api';

function passwordsMatch(control: AbstractControl): ValidationErrors | null {
  return control.get('password')?.value === control.get('confirmPassword')?.value ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-register', imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="auth-page">
      <a class="brand auth-brand" routerLink="/"><span class="brand-mark">F</span> FitBook</a>
      <section class="auth-card">
        <span class="eyebrow">Empieza hoy</span><h1>Crea tu cuenta</h1><p class="muted">Tus rutinas, ejercicios y objetivos en un solo lugar.</p>
        @if (error()) { <div class="alert alert-error">{{ error() }}</div> }
        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <div class="field"><label for="name">Nombre</label><input id="name" formControlName="name" autocomplete="name" placeholder="Tu nombre completo">@if (invalid('name')) { <small>Ingresa entre 2 y 100 caracteres.</small> }</div>
          <div class="field"><label for="email">Correo electrónico</label><input id="email" type="email" formControlName="email" autocomplete="email" placeholder="tu@correo.com">@if (invalid('email')) { <small>Ingresa un correo válido.</small> }</div>
          <div class="field"><label for="password">Contraseña</label><div class="password-field"><input id="password" [type]="showPassword() ? 'text' : 'password'" formControlName="password" autocomplete="new-password" placeholder="Mínimo 8 caracteres"><button type="button" (click)="showPassword.set(!showPassword())">{{ showPassword() ? 'Ocultar' : 'Mostrar' }}</button></div>@if (invalid('password')) { <small>Usa entre 8 y 100 caracteres.</small> }</div>
          <div class="field"><label for="confirm">Confirmar contraseña</label><input id="confirm" [type]="showPassword() ? 'text' : 'password'" formControlName="confirmPassword" autocomplete="new-password">@if (form.hasError('passwordMismatch') && form.controls.confirmPassword.touched) { <small>Las contraseñas no coinciden.</small> }</div>
          <button class="button button-primary button-full" [disabled]="loading()">{{ loading() ? 'Creando cuenta…' : 'Crear cuenta' }}</button>
        </form>
        <p class="auth-switch">¿Ya tienes cuenta? <a routerLink="/login">Inicia sesión</a></p>
      </section>
    </main>`
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder); private readonly auth = inject(AuthService); private readonly router = inject(Router);
  readonly loading = signal(false); readonly error = signal(''); readonly showPassword = signal(false);
  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(180)]],
    password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(100)]],
    confirmPassword: ['', Validators.required]
  }, { validators: passwordsMatch });
  invalid(name: 'name' | 'email' | 'password'): boolean { const c = this.form.controls[name]; return c.invalid && c.touched; }
  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const { name, email, password } = this.form.getRawValue(); this.loading.set(true); this.error.set('');
    this.auth.register({ name, email, password }).pipe(finalize(() => this.loading.set(false))).subscribe({
      next: () => void this.router.navigate(['/login'], { state: { registered: true } }),
      error: e => this.error.set(errorMessage(e))
    });
  }
}
