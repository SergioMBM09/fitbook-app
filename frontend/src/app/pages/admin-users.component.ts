import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../core/auth.service';
import { FitbookService } from '../core/fitbook.service';
import { UserProfile } from '../core/models';
import { errorMessage } from '../core/api';
import { LucideTrash2, LucideUsers, LucideX } from '@lucide/angular';

@Component({
  selector: 'app-admin-users',
  imports: [LucideTrash2, LucideUsers, LucideX],
  template: `
    <header class="page-header"><div><span class="eyebrow">Administración</span><h1>Usuarios registrados</h1><p>Consulta y administra las cuentas de FitBook.</p></div></header>
    @if (loading()) { <div class="loading-state"><span class="spinner"></span> Cargando usuarios…</div> }
    @else {
      @if (error()) { <div class="alert alert-error">{{ error() }}</div> }
      <section class="panel admin-users-panel">
        <div class="panel-heading"><div><h2><svg lucideUsers [size]="20" [strokeWidth]="2"></svg> Usuarios</h2><p>{{ users().length }} cuentas registradas</p></div></div>
        <div class="admin-table" role="table" aria-label="Usuarios registrados">
          <div class="admin-table-row admin-table-head" role="row"><strong>Nombre</strong><strong>Correo</strong><strong>Rol</strong><strong></strong></div>
          @for (user of users(); track user.id) {
            <div class="admin-table-row" role="row"><div><strong>{{ user.name }}</strong></div><div>{{ user.email }}</div><div><span class="pill">{{ roleLabel(user) }}</span></div><div>@if (user.id !== auth.currentProfile()?.id) { <button class="icon-button danger" type="button" title="Eliminar usuario" aria-label="Eliminar a {{ user.name }}" (click)="confirmDelete(user)"><svg lucideTrash2 [size]="18" [strokeWidth]="2"></svg></button> } @else { <small>Tu cuenta</small> }</div></div>
          }
          @if (!users().length) { <div class="empty-compact"><p>No hay usuarios registrados.</p></div> }
        </div>
      </section>
    }
    @if (selected()) {
      <div class="modal-backdrop" (click)="closeModal()"></div>
      <section class="modal" role="dialog" aria-modal="true" aria-labelledby="delete-user-title">
        <div class="modal-head"><div><span class="eyebrow">Confirmación requerida</span><h2 id="delete-user-title">Eliminar usuario</h2></div><button class="icon-button" type="button" aria-label="Cerrar" (click)="closeModal()"><svg lucideX [size]="18" [strokeWidth]="2"></svg></button></div>
        <p>¿Eliminar permanentemente a <strong>{{ selected()?.name }}</strong> ({{ selected()?.email }})? También se eliminarán sus ejercicios y rutinas.</p>
        @if (deleteError()) { <div class="alert alert-error">{{ deleteError() }}</div> }
        <div class="modal-actions"><button class="button button-secondary" type="button" (click)="closeModal()">Cancelar</button><button class="button button-danger" type="button" [disabled]="deleting()" (click)="deleteSelected()"><svg lucideTrash2 [size]="18" [strokeWidth]="2"></svg>{{ deleting() ? 'Eliminando…' : 'Eliminar usuario' }}</button></div>
      </section>
    }
  `
})
export class AdminUsersComponent {
  readonly auth = inject(AuthService);
  private readonly api = inject(FitbookService);
  readonly users = signal<UserProfile[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly selected = signal<UserProfile | null>(null);
  readonly deleting = signal(false);
  readonly deleteError = signal('');

  constructor() { this.load(); }
  load(): void {
    this.loading.set(true); this.error.set('');
    this.api.users().subscribe({
      next: users => { this.users.set(users); this.loading.set(false); },
      error: e => { this.error.set(errorMessage(e)); this.loading.set(false); }
    });
  }
  roleLabel(user: UserProfile): string {
    return user.roles.includes('ROLE_ADMIN') ? 'Administrador' : 'Cliente';
  }
  confirmDelete(user: UserProfile): void {
    if (user.id === this.auth.currentProfile()?.id) return;
    this.deleteError.set('');
    this.selected.set(user);
  }
  closeModal(): void { if (!this.deleting()) this.selected.set(null); }
  deleteSelected(): void {
    const user = this.selected();
    if (!user || user.id === this.auth.currentProfile()?.id) return;
    this.deleting.set(true); this.deleteError.set('');
    this.api.deleteUser(user.id).subscribe({
      next: () => { this.deleting.set(false); this.selected.set(null); this.load(); },
      error: e => { this.deleting.set(false); this.deleteError.set(errorMessage(e)); }
    });
  }
}
