import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-registro',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="card narrow">
      <h2>Crear cuenta</h2>
      <form [formGroup]="form" (ngSubmit)="submit()">
        <label>Nombre
          <input formControlName="name" autocomplete="name" />
          @if (f.name.touched && f.name.invalid) { <small class="error">El nombre es obligatorio</small> }
        </label>
        <label>Email
          <input type="email" formControlName="email" autocomplete="email" />
          @if (f.email.touched && f.email.invalid) { <small class="error">Ingresa un correo válido</small> }
        </label>
        <label>Contraseña
          <input type="password" formControlName="password" autocomplete="new-password" />
          @if (f.password.touched && f.password.invalid) { <small class="error">Mínimo 8 caracteres</small> }
        </label>
        <button class="primary" [disabled]="form.invalid || loading()">Registrarme</button>
      </form>
      <p class="muted">¿Ya tienes cuenta? <a routerLink="/login">Inicia sesión</a></p>
    </section>
  `,
})
export class Registro {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  protected readonly loading = signal(false);
  protected readonly form = inject(FormBuilder).nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });
  protected get f() { return this.form.controls; }

  protected submit(): void {
    this.loading.set(true);
    this.auth.register(this.form.getRawValue()).subscribe({
      next: () => {
        this.toast.ok('Cuenta creada. Ya puedes iniciar sesión.');
        this.router.navigate(['/login']);
      },
      error: () => this.loading.set(false),
    });
  }
}
