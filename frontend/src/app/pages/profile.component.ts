
import { Component, inject, signal } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';

import { AuthService } from '../core/auth.service';
import { FitbookService } from '../core/fitbook.service';
import { UserProfile } from '../core/models';
import { errorMessage } from '../core/api';

import {
  LucideLogOut,
  LucideSave,
  LucideTrash2,
  LucideTriangleAlert,
  LucideX
} from '@lucide/angular';

@Component({
  selector: 'app-profile',
  imports: [
    ReactiveFormsModule,
    LucideLogOut,
    LucideSave,
    LucideTrash2,
    LucideTriangleAlert,
    LucideX
  ],
  template: `
    <header class="page-header">
      <div>
        <span class="eyebrow">Configuración de cuenta</span>
        <h1>Mi perfil</h1>
        <p>Consulta y actualiza la información asociada a tu cuenta.</p>
      </div>
    </header>

    @if (loading()) {
      <div class="loading-state">
        <span class="spinner"></span>
        Cargando perfil…
      </div>
    } @else {

      <section class="profile-grid">

        <!-- TARJETA IZQUIERDA: PERFIL -->
        <article class="profile-summary">

          <div class="avatar avatar-large">
            {{ initials() }}
          </div>

          <h2>{{ profile()?.name }}</h2>
          <p>{{ profile()?.email }}</p>

          <span class="pill">Usuario FitBook</span>

          <hr>

          <!-- CERRAR SESIÓN -->
          <button
            class="button button-danger button-full"
            type="button"
            (click)="logout()">
            <svg
              lucideLogOut
              [size]="18"
              [strokeWidth]="2">
            </svg>
            Cerrar sesión
          </button>

          <!-- ZONA DE PELIGRO INTEGRADA -->
          <section class="danger-zone">

            <div class="danger-info">

              <span class="danger-icon">
                <svg
                  lucideTriangleAlert
                  [size]="20"
                  [strokeWidth]="2">
                </svg>
              </span>

              <div>
                <h3>Zona de peligro</h3>
                <p>
                  Eliminar tu cuenta borrará permanentemente
                  tus ejercicios y rutinas.
                </p>
              </div>

            </div>

            <button
              class="button button-danger button-full"
              type="button"
              [disabled]="auth.isAdmin()"
              (click)="openDeleteModal()">

              <svg
                lucideTrash2
                [size]="18"
                [strokeWidth]="2">
              </svg>

              Eliminar mi cuenta
            </button>

            @if (auth.isAdmin()) {
              <p class="admin-delete-note">
                Las cuentas administrativas no pueden
                eliminarse desde esta pantalla.
              </p>
            }

          </section>

        </article>

        <!-- TARJETA DERECHA: INFORMACIÓN PERSONAL -->
        <article class="panel profile-form">

          <div class="panel-heading">
            <div>
              <h2>Información personal</h2>
              <p>Estos datos identifican tu cuenta.</p>
            </div>
          </div>

          @if (message()) {
            <div class="alert alert-success">
              {{ message() }}
            </div>
          }

          @if (error()) {
            <div class="alert alert-error">
              {{ error() }}
            </div>
          }

          <form
            [formGroup]="form"
            (ngSubmit)="save()">

            <!-- NOMBRE -->
            <div class="field">
              <label for="profile-name">
                Nombre completo
                <span
                  class="required-mark"
                  aria-label="obligatorio">*</span>
              </label>

              <input
                id="profile-name"
                formControlName="name"
                autocomplete="name"
                [attr.aria-invalid]="
                  form.controls.name.invalid &&
                  form.controls.name.touched
                ">

              @if (
                form.controls.name.invalid &&
                form.controls.name.touched
              ) {
                <small>
                  {{
                    form.controls.name.errors?.['required']
                      ? 'El nombre es obligatorio.'
                      : 'El nombre no puede superar 100 caracteres.'
                  }}
                </small>
              }
            </div>

            <!-- CORREO ELECTRÓNICO -->
            <div class="field">
              <label for="profile-email">
                Correo electrónico
                <span
                  class="required-mark"
                  aria-label="obligatorio">*</span>
              </label>

              <input
                id="profile-email"
                type="email"
                formControlName="email"
                autocomplete="email"
                [attr.aria-invalid]="
                  form.controls.email.invalid &&
                  form.controls.email.touched
                ">

              @if (
                form.controls.email.invalid &&
                form.controls.email.touched
              ) {
                <small>
                  {{
                    form.controls.email.errors?.['required']
                      ? 'El correo es obligatorio.'
                      : 'Ingresa un correo válido de máximo 180 caracteres.'
                  }}
                </small>
              }
            </div>

            <div class="form-note">
              <span>i</span>
              <p>
                Si cambias tu correo, úsalo la próxima vez
                que inicies sesión.
              </p>
            </div>

            <div class="modal-actions">
              <button
                class="button button-primary"
                type="submit"
                [disabled]="saving() || form.pristine || form.invalid">

                <svg
                  lucideSave
                  [size]="18"
                  [strokeWidth]="2">
                </svg>

                {{
                  saving()
                    ? 'Guardando…'
                    : 'Guardar cambios'
                }}
              </button>
            </div>

          </form>

        </article>

      </section>

      @if (deleteModal()) {

        <div
          class="modal-backdrop"
          (click)="closeDeleteModal()">
        </div>

        <section
          class="modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-account-title">

          <div class="modal-head">
            <div>
              <span class="eyebrow">
                Acción irreversible
              </span>
              <h2 id="delete-account-title">
                Eliminar mi cuenta
              </h2>
            </div>

            <button
              class="icon-button"
              type="button"
              aria-label="Cerrar"
              (click)="closeDeleteModal()">

              <svg
                lucideX
                [size]="18"
                [strokeWidth]="2">
              </svg>
            </button>
          </div>

          <p>
            Esta eliminación es permanente.
            Se borrarán tu perfil, ejercicios y rutinas,
            y no podrá deshacerse.
          </p>

          <!-- CONFIRMACIÓN -->
          <label class="confirm-row">

            <input
              type="checkbox"
              [checked]="deleteAcknowledged()"
              (change)="
                deleteAcknowledged.set(
                  $any($event.target).checked
                )
              ">

            <span>
              Confirmo que deseo eliminar
              permanentemente mi cuenta.
            </span>

          </label>

          <!-- TEXTO DE CONFIRMACIÓN -->
          <div class="field">

            <label for="delete-confirmation">
              Escribe
              <strong>ELIMINAR MI CUENTA</strong>
            </label>

            <input
              id="delete-confirmation"
              [value]="deleteText()"
              (input)="
                deleteText.set(
                  $any($event.target).value
                )
              "
              autocomplete="off">

          </div>

          @if (deleteError()) {
            <div class="alert alert-error">
              {{ deleteError() }}
            </div>
          }

          <!-- ACCIONES DEL MODAL -->
          <div class="modal-actions">

            <button
              class="button button-secondary"
              type="button"
              (click)="closeDeleteModal()">
              Cancelar
            </button>

            <button
              class="button button-danger"
              type="button"
              [disabled]="
                deleting() ||
                !deleteConfirmed()
              "
              (click)="deleteAccount()">

              <svg
                lucideTrash2
                [size]="18"
                [strokeWidth]="2">
              </svg>

              {{
                deleting()
                  ? 'Eliminando…'
                  : 'Eliminar definitivamente'
              }}
            </button>

          </div>

        </section>
      }

    }
  `
})
export class ProfileComponent {

  readonly auth = inject(AuthService);

  private readonly api = inject(FitbookService);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);

  readonly profile = signal<UserProfile | null>(null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly message = signal('');
  readonly error = signal('');

  readonly deleteModal = signal(false);
  readonly deleteAcknowledged = signal(false);
  readonly deleteText = signal('');
  readonly deleting = signal(false);
  readonly deleteError = signal('');

  readonly form = this.fb.nonNullable.group({
    name: [
      '',
      [
        Validators.required,
        Validators.maxLength(100)
      ]
    ],
    email: [
      '',
      [
        Validators.required,
        Validators.email,
        Validators.maxLength(180)
      ]
    ]
  });

  constructor() {
    this.auth.profile().subscribe({
      next: user => {
        this.profile.set(user);

        this.form.reset({
          name: user.name,
          email: user.email
        });

        this.loading.set(false);
      },
      error: e => {
        this.error.set(errorMessage(e));
        this.loading.set(false);
      }
    });
  }

  initials(): string {
    return (this.profile()?.name || 'F')
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(p => p[0])
      .join('')
      .toUpperCase();
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.saving() || this.form.pristine) {
      return;
    }

    const previousEmail = this.profile()?.email;

    this.saving.set(true);
    this.error.set('');
    this.message.set('');

    this.api
      .updateProfile(this.form.getRawValue())
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: user => {
          this.profile.set(user);

          this.form.reset({
            name: user.name,
            email: user.email
          });

          if (previousEmail !== user.email) {
            this.auth.logout();

            void this.router.navigate(
              ['/login'],
              {
                queryParams: {
                  profile: 'email-updated'
                }
              }
            );

            return;
          }

          this.message.set(
            'Perfil actualizado correctamente.'
          );
        },

        error: e => {
          this.error.set(errorMessage(e));
        }
      });
  }

  openDeleteModal(): void {
    if (this.auth.isAdmin()) {
      return;
    }

    this.deleteError.set('');
    this.deleteAcknowledged.set(false);
    this.deleteText.set('');
    this.deleteModal.set(true);
  }

  closeDeleteModal(): void {
    if (!this.deleting()) {
      this.deleteModal.set(false);
    }
  }

  deleteConfirmed(): boolean {
    return (
      this.deleteAcknowledged() &&
      this.deleteText().trim() === 'ELIMINAR MI CUENTA'
    );
  }

  deleteAccount(): void {
    if (
      this.auth.isAdmin() ||
      !this.deleteConfirmed() ||
      this.deleting()
    ) {
      return;
    }

    this.deleting.set(true);
    this.deleteError.set('');

    this.api
      .deleteMyAccount()
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => {
          this.auth.logout();
          void this.router.navigate(['/']);
        },

        error: e => {
          this.deleteError.set(errorMessage(e));
        }
      });
  }

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/']);
  }
}
