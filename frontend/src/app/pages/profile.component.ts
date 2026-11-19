import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { FitbookService } from '../core/fitbook.service';
import { UserProfile } from '../core/models';
import { errorMessage } from '../core/api';

@Component({
  selector: 'app-profile', imports: [ReactiveFormsModule],
  template: `
    <header class="page-header"><div><span class="eyebrow">Configuración de cuenta</span><h1>Mi perfil</h1><p>Consulta y actualiza la información asociada a tu cuenta.</p></div></header>
    @if (loading()) { <div class="loading-state"><span class="spinner"></span> Cargando perfil…</div> }
    @else { <section class="profile-grid"><article class="profile-summary"><div class="avatar avatar-large">{{ initials() }}</div><h2>{{ profile()?.name }}</h2><p>{{ profile()?.email }}</p><span class="pill">Usuario FitBook</span><hr><button class="button button-danger button-full" type="button" (click)="logout()">Cerrar sesión</button></article><article class="panel profile-form"><div class="panel-heading"><div><h2>Información personal</h2><p>Estos datos identifican tu cuenta.</p></div></div>@if (message()) { <div class="alert alert-success">{{ message() }}</div> } @if (error()) { <div class="alert alert-error">{{ error() }}</div> }<form [formGroup]="form" (ngSubmit)="save()"><div class="field"><label>Nombre completo <span class="required-mark" aria-label="obligatorio">*</span></label><input formControlName="name" autocomplete="name" [attr.aria-invalid]="form.controls.name.invalid && form.controls.name.touched">@if (form.controls.name.invalid && form.controls.name.touched) { <small>{{ form.controls.name.errors?.['required'] ? 'El nombre es obligatorio.' : 'El nombre no puede superar 100 caracteres.' }}</small> }</div><div class="field"><label>Correo electrónico <span class="required-mark" aria-label="obligatorio">*</span></label><input type="email" formControlName="email" autocomplete="email" [attr.aria-invalid]="form.controls.email.invalid && form.controls.email.touched">@if (form.controls.email.invalid && form.controls.email.touched) { <small>{{ form.controls.email.errors?.['required'] ? 'El correo es obligatorio.' : 'Ingresa un correo válido de máximo 180 caracteres.' }}</small> }</div><div class="form-note"><span>i</span><p>Si cambias tu correo, úsalo la próxima vez que inicies sesión.</p></div><div class="modal-actions"><button class="button button-primary" [disabled]="saving() || form.pristine">{{ saving() ? 'Guardando…' : 'Guardar cambios' }}</button></div></form></article></section> }
  `
})
export class ProfileComponent {
  private readonly auth = inject(AuthService); private readonly api = inject(FitbookService); private readonly fb = inject(FormBuilder); private readonly router = inject(Router);
  readonly profile = signal<UserProfile | null>(null); readonly loading = signal(true); readonly saving = signal(false); readonly message = signal(''); readonly error = signal('');
  readonly form = this.fb.nonNullable.group({ name: ['', [Validators.required, Validators.maxLength(100)]], email: ['', [Validators.required, Validators.email, Validators.maxLength(180)]] });
  constructor() { this.auth.profile().subscribe({ next: user => { this.profile.set(user); this.form.reset({ name: user.name, email: user.email }); this.loading.set(false); }, error: e => { this.error.set(errorMessage(e)); this.loading.set(false); } }); }
  initials(): string { return (this.profile()?.name || 'F').split(' ').slice(0, 2).map(p => p[0]).join('').toUpperCase(); }
  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const previousEmail = this.profile()?.email;
    this.saving.set(true);
    this.error.set('');
    this.api.updateProfile(this.form.getRawValue()).pipe(finalize(() => this.saving.set(false))).subscribe({
      next: user => {
        this.profile.set(user);
        this.form.reset({ name: user.name, email: user.email });
        if (previousEmail !== user.email) {
          this.auth.logout();
          void this.router.navigate(['/login'], { queryParams: { profile: 'email-updated' } });
          return;
        }
        this.message.set('Perfil actualizado correctamente.');
      },
      error: e => this.error.set(errorMessage(e))
    });
  }
  logout(): void { this.auth.logout(); void this.router.navigate(['/']); }
}
