import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { UserProfile } from '../core/models';

@Component({
  selector: 'app-layout', imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-shell" [class.menu-open]="menuOpen()">
      <aside class="sidebar">
        <a class="brand" routerLink="/app/dashboard"><img class="brand-mark" src="/fitbook-mark.svg" alt="" width="34" height="34"><span>FitBook</span></a>
        <nav aria-label="Navegación principal">
          <a routerLink="/app/dashboard" routerLinkActive="active"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 11.5 12 4l9 7.5M5 10v10h14V10M9 20v-6h6v6"/></svg></span><span>Resumen</span></a>
          <a routerLink="/app/routines" routerLinkActive="active"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 8v8M3 10v4M19 8v8M21 10v4M5 12h14"/></svg></span><span>Rutinas</span></a>
          <a routerLink="/app/exercises" routerLinkActive="active"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 7h10v10H7zM4 10v4M20 10v4M7 12h10"/></svg></span><span>Ejercicios</span></a>
          <a routerLink="/app/profile" routerLinkActive="active"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3"/><path d="M5 20c.8-4 3.1-6 7-6s6.2 2 7 6"/></svg></span><span>Mi perfil</span></a>
        </nav>
        <div class="sidebar-user">
          <div class="avatar">{{ initials() }}</div><div><strong>{{ user()?.name || 'Mi cuenta' }}</strong><small>{{ user()?.email || '' }}</small></div>
          <button class="icon-button logout-button" type="button" title="Cerrar sesión" aria-label="Cerrar sesión" (click)="logout()"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 5H5v14h5M14 8l4 4-4 4M8 12h10"/></svg></button>
        </div>
      </aside>
      <header class="mobile-header"><button class="icon-button menu-toggle" type="button" (click)="menuOpen.set(!menuOpen())" aria-label="Abrir menú"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button><a class="brand" routerLink="/app/dashboard"><img class="brand-mark" src="/fitbook-mark.svg" alt="" width="34" height="34"><span>FitBook</span></a></header>
      @if (menuOpen()) { <button class="menu-backdrop" aria-label="Cerrar menú" (click)="menuOpen.set(false)"></button> }
      <main class="content" (click)="menuOpen.set(false)">@if (profileError()) { <div class="alert alert-error">{{ profileError() }}</div> }<router-outlet /></main>
    </div>`
})
export class AppLayoutComponent {
  private readonly auth = inject(AuthService); private readonly router = inject(Router);
  readonly menuOpen = signal(false); readonly user = signal<UserProfile | null>(null);
  readonly profileError = signal('');
  constructor() { this.auth.profile().subscribe({ next: value => { this.user.set(value); this.profileError.set(''); }, error: () => this.profileError.set('No se pudo cargar la información de tu cuenta.') }); }
  initials(): string { return (this.user()?.name || 'F').split(' ').slice(0, 2).map(p => p[0]).join('').toUpperCase(); }
  logout(): void { this.auth.logout(); void this.router.navigate(['/']); }
}
