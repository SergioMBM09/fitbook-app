
import { Component, inject, signal } from '@angular/core';
import {
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router';

import { AuthService } from '../core/auth.service';

import {
  LucideShieldCheck,
  LucideUsers,
  LucideHouse,
  LucideLogOut,
  LucideMenu,
  LucideCalendarDays,
  LucideChartNoAxesCombined
} from '@lucide/angular';

@Component({
  selector: 'app-admin-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    LucideShieldCheck,
    LucideUsers,
    LucideHouse,
    LucideLogOut,
    LucideMenu,
    LucideCalendarDays,
    LucideChartNoAxesCombined
  ],
  template: `
    <div class="admin-shell"
         [class.admin-menu-open]="menuOpen()">

      <aside id="admin-navigation" class="admin-sidebar" (keydown.escape)="menuOpen.set(false)">

        <a class="admin-brand" routerLink="/admin/dashboard">
          <span class="admin-brand-icon">
            <svg lucideShieldCheck [size]="24"></svg>
          </span>

          <span>
            <strong><span class="brand-fit">Fit</span><span class="brand-book">Book</span></strong>
            <small>ADMIN CONSOLE</small>
          </span>
        </a>

        <div class="admin-menu-label">
          ADMINISTRACIÓN
        </div>

        <nav aria-label="Navegación administrativa">

          <a
            routerLink="/admin/dashboard"
            routerLinkActive="active"
            (click)="menuOpen.set(false)">

            <svg lucideHouse [size]="20"></svg>
            Dashboard
          </a>

          <a
            routerLink="/admin/users"
            routerLinkActive="active"
            (click)="menuOpen.set(false)">

            <svg lucideUsers [size]="20"></svg>
            Gestión de usuarios
          </a>
          <a routerLink="/admin/services" routerLinkActive="active" (click)="menuOpen.set(false)">
            <svg lucideCalendarDays [size]="20"></svg>
            Servicios deportivos
          </a>
          <a routerLink="/admin/reports" routerLinkActive="active" (click)="menuOpen.set(false)">
            <svg lucideChartNoAxesCombined [size]="20"></svg>
            Reportes
          </a>

        </nav>

        <div class="admin-sidebar-bottom">

          <div class="admin-account">
            <span class="admin-account-avatar">
              <svg lucideShieldCheck [size]="19"></svg>
            </span>

            <div>
              <strong>
                {{ auth.currentProfile()?.name || 'Administrador' }}
              </strong>
              <small>Administrador del sistema</small>
            </div>
          </div>

          <button
            type="button"
            class="admin-logout"
            (click)="logout()">

            <svg lucideLogOut [size]="18"></svg>
            Cerrar sesión
          </button>

        </div>
      </aside>

      <header class="admin-mobile-header">
        <button
          type="button"
          aria-label="Abrir menú administrativo"
          [attr.aria-expanded]="menuOpen()"
          aria-controls="admin-navigation"
          (click)="menuOpen.set(!menuOpen())">
          <svg lucideMenu [size]="22"></svg>
        </button>
        <strong>FitBook Admin</strong>
      </header>

      @if (menuOpen()) {
        <button
          type="button"
          class="admin-overlay"
          aria-label="Cerrar menú"
          (click)="menuOpen.set(false)">
        </button>
      }

      <main class="admin-main">
        <router-outlet />
      </main>

    </div>
  `
})
export class AdminLayoutComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly menuOpen = signal(false);

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/login']);
  }
}
