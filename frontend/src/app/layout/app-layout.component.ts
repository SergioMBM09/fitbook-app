import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { UserProfile } from '../core/models';

@Component({
  selector: 'app-layout', imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-shell" [class.menu-open]="menuOpen()">
      <aside class="sidebar">
        <a class="brand" routerLink="/app/dashboard"><span class="brand-mark">F</span> FitBook</a>
        <nav aria-label="Navegación principal">
          <a routerLink="/app/dashboard" routerLinkActive="active"><span>⌂</span> Resumen</a>
          <a routerLink="/app/routines" routerLinkActive="active"><span>▤</span> Rutinas</a>
          <a routerLink="/app/exercises" routerLinkActive="active"><span>◇</span> Ejercicios</a>
          <a routerLink="/app/profile" routerLinkActive="active"><span>○</span> Mi perfil</a>
        </nav>
        <div class="sidebar-user">
          <div class="avatar">{{ initials() }}</div><div><strong>{{ user()?.name || 'Mi cuenta' }}</strong><small>{{ user()?.email || '' }}</small></div>
          <button class="icon-button" type="button" title="Cerrar sesión" (click)="logout()">↪</button>
        </div>
      </aside>
      <header class="mobile-header"><button class="icon-button" type="button" (click)="menuOpen.set(!menuOpen())" aria-label="Abrir menú">☰</button><a class="brand" routerLink="/app/dashboard"><span class="brand-mark">F</span> FitBook</a></header>
      @if (menuOpen()) { <button class="menu-backdrop" aria-label="Cerrar menú" (click)="menuOpen.set(false)"></button> }
      <main class="content" (click)="menuOpen.set(false)"><router-outlet /></main>
    </div>`
})
export class AppLayoutComponent {
  private readonly auth = inject(AuthService); private readonly router = inject(Router);
  readonly menuOpen = signal(false); readonly user = signal<UserProfile | null>(null);
  constructor() { this.auth.profile().subscribe({ next: value => this.user.set(value) }); }
  initials(): string { return (this.user()?.name || 'F').split(' ').slice(0, 2).map(p => p[0]).join('').toUpperCase(); }
  logout(): void { this.auth.logout(); void this.router.navigate(['/']); }
}
