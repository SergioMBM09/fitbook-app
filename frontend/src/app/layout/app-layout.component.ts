import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { UserProfile } from '../core/models';
import {
  LucideHouse,
  LucideClipboardList,
  LucideDumbbell,
  LucideUserRound,
  LucideLogOut,
  LucideMenu,
  LucideShieldCheck,
  LucideCalendarDays,
  LucideTicketCheck,
} from '@lucide/angular';

@Component({
  selector: 'app-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    LucideHouse,
    LucideClipboardList,
    LucideDumbbell,
    LucideUserRound,
    LucideLogOut,
    LucideMenu,
    LucideShieldCheck,
    LucideCalendarDays,
    LucideTicketCheck,
  ],
  template: ` <div class="app-shell" [class.menu-open]="menuOpen()">
    <aside id="client-navigation" class="sidebar" (keydown.escape)="menuOpen.set(false)">
      <a class="brand" routerLink="/app/dashboard"
        ><span class="brand-mark"
          ><svg lucideDumbbell [size]="20" [strokeWidth]="2" aria-hidden="true"></svg></span
        ><span><span class="brand-fit">Fit</span><span class="brand-book">Book</span></span></a
      >
      <nav aria-label="Navegación principal">
        <a routerLink="/app/dashboard" routerLinkActive="active" (click)="menuOpen.set(false)"
          ><span class="nav-icon"><svg lucideHouse [size]="20" [strokeWidth]="2"></svg></span
          ><span>Resumen</span></a
        >
        <a routerLink="/app/routines" routerLinkActive="active" (click)="menuOpen.set(false)"
          ><span class="nav-icon"
            ><svg lucideClipboardList [size]="20" [strokeWidth]="2"></svg></span
          ><span>Rutinas</span></a
        >
        <a routerLink="/app/exercises" routerLinkActive="active" (click)="menuOpen.set(false)"
          ><span class="nav-icon"><svg lucideDumbbell [size]="20" [strokeWidth]="2"></svg></span
          ><span>Ejercicios</span></a
        >
        <a routerLink="/app/profile" routerLinkActive="active" (click)="menuOpen.set(false)"
          ><span class="nav-icon"><svg lucideUserRound [size]="20" [strokeWidth]="2"></svg></span
          ><span>Mi perfil</span></a
        >
        <a routerLink="/app/services" routerLinkActive="active" (click)="menuOpen.set(false)"
          ><span class="nav-icon"><svg lucideCalendarDays [size]="20" [strokeWidth]="2"></svg></span
          ><span>Servicios</span></a
        >
        <a routerLink="/app/reservations" routerLinkActive="active" (click)="menuOpen.set(false)"
          ><span class="nav-icon"><svg lucideTicketCheck [size]="20" [strokeWidth]="2"></svg></span
          ><span>Mis reservas</span></a
        >
        @if (auth.isAdmin()) {
          <a routerLink="/admin/dashboard" routerLinkActive="active" (click)="menuOpen.set(false)"
            ><span class="nav-icon"
              ><svg lucideShieldCheck [size]="20" [strokeWidth]="2"></svg></span
            ><span>Administración</span></a
          >
        }
      </nav>
      <div class="sidebar-user">
        <div class="avatar">{{ initials() }}</div>
        <div>
          <strong>{{ user()?.name || 'Mi cuenta' }}</strong
          ><small>{{ user()?.email || '' }}</small>
        </div>
        <button
          class="icon-button logout-button"
          type="button"
          title="Cerrar sesión"
          aria-label="Cerrar sesión"
          (click)="logout()"
        >
          <svg lucideLogOut [size]="21" [strokeWidth]="2"></svg>
        </button>
      </div>
    </aside>
    <header class="mobile-header">
      <button
        class="icon-button menu-toggle"
        type="button"
        (click)="menuOpen.set(!menuOpen())"
        [attr.aria-expanded]="menuOpen()"
        aria-controls="client-navigation"
        aria-label="Abrir menú"
      >
        <svg lucideMenu [size]="22" [strokeWidth]="2"></svg></button
      ><a class="brand" routerLink="/app/dashboard"
        ><span class="brand-mark"
          ><svg lucideDumbbell [size]="20" [strokeWidth]="2" aria-hidden="true"></svg></span
        ><span><span class="brand-fit">Fit</span><span class="brand-book">Book</span></span></a
      >
    </header>
    @if (menuOpen()) {
      <button class="menu-backdrop" aria-label="Cerrar menú" (click)="menuOpen.set(false)"></button>
    }
    <main class="content" (click)="menuOpen.set(false)">
      @if (profileError()) {
        <div class="alert alert-error">{{ profileError() }}</div>
      }
      <router-outlet />
    </main>
  </div>`,
})
export class AppLayoutComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly menuOpen = signal(false);
  readonly user = signal<UserProfile | null>(null);
  readonly profileError = signal('');
  constructor() {
    this.auth.profile().subscribe({
      next: (value) => {
        this.user.set(value);
        this.profileError.set('');
      },
      error: () => this.profileError.set('No se pudo cargar la información de tu cuenta.'),
    });
  }
  initials(): string {
    return (this.user()?.name || 'F')
      .split(' ')
      .slice(0, 2)
      .map((p) => p[0])
      .join('')
      .toUpperCase();
  }
  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/']);
  }
}
