import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FitbookService } from '../core/fitbook.service';
import { Dashboard } from '../core/models';
import { errorMessage } from '../core/api';

@Component({
  selector: 'app-dashboard', imports: [RouterLink, DatePipe],
  template: `
    <section class="dashboard-hero">
      <div class="dashboard-hero-copy"><span class="dashboard-kicker">PANEL PRINCIPAL</span><h1>{{ data() ? 'Hola, ' + firstName() : 'Tu resumen' }}</h1><p>Tu siguiente avance comienza con una rutina clara y consistente.</p><a class="button lime-button" routerLink="/app/routines"><span>＋</span> Nueva rutina</a></div>
      <div class="hero-athlete" aria-hidden="true"><div class="hero-ring"><svg viewBox="0 0 220 220"><circle cx="110" cy="110" r="82"/><circle cx="110" cy="110" r="82"/></svg><div class="hero-dumbbell"><svg viewBox="0 0 120 80"><path d="M18 30v20M30 22v36M90 22v36M102 30v20M30 40h60"/></svg></div></div></div>
    </section>
    @if (loading()) { <div class="loading-state"><span class="spinner"></span> Cargando tu información…</div> }
    @if (error()) { <div class="alert alert-error">{{ error() }} <button type="button" (click)="load()">Reintentar</button></div> }
    @if (data(); as dashboard) {
      <section class="stats-grid">
        <article class="stat-card"><div class="stat-card-top"><div><span>Rutinas</span><strong>{{ dashboard.routineCount }}</strong></div><span class="stat-icon"><svg viewBox="0 0 24 24"><path d="M5 8v8M3 10v4M19 8v8M21 10v4M5 12h14"/></svg></span></div><small>{{ dashboard.activeRoutineCount }} activas</small></article>
        <article class="stat-card"><div class="stat-card-top"><div><span>Ejercicios</span><strong>{{ dashboard.exerciseCount }}</strong></div><span class="stat-icon"><svg viewBox="0 0 24 24"><path d="M7 7h10v10H7zM4 10v4M20 10v4M7 12h10"/></svg></span></div><small>en tu biblioteca</small></article>
        <article class="stat-card stat-accent"><div class="stat-card-top"><div><span>Estado</span><strong>{{ dashboard.routineCount ? 'En marcha' : 'Comienza hoy' }}</strong></div><span class="stat-icon lime"><svg viewBox="0 0 24 24"><path d="M12 3v18M5 12l7-7 7 7M5 17l7-7 7 7"/></svg></span></div><small>{{ dashboard.routineCount ? dashboard.activeRoutineCount + ' rutinas activas' : 'Crea tu primera rutina' }}</small></article>
      </section>
      <section class="progress-strip"><div class="progress-ring" [style.--progress]="routineProgress(dashboard) + '%'" aria-label="Progreso de planificación: {{ routineProgress(dashboard) }}%"><span>{{ routineProgress(dashboard) }}%</span></div><div class="progress-copy"><strong>Progreso de planificación</strong><small>{{ dashboard.routineCount ? dashboard.activeRoutineCount + ' de ' + dashboard.routineCount + ' rutinas activas' : 'Aún no hay rutinas registradas' }}</small></div><a class="progress-action" routerLink="/app/routines" aria-label="Gestionar progreso de rutinas">Ver rutinas <b aria-hidden="true">›</b></a></section>
      <section class="dashboard-grid">
        <article class="panel"><div class="panel-heading"><div><h2>Actividad reciente</h2><p>Últimos cambios en tus datos</p></div></div>
          @if (dashboard.recentActivities.length) { <div class="activity-list">@for (activity of dashboard.recentActivities; track activity.type + activity.title + activity.occurredAt) { <div><span class="activity-icon"><svg viewBox="0 0 24 24" aria-hidden="true">@if (activity.type === 'RUTINA') { <path d="M5 8v8M3 10v4M19 8v8M21 10v4M5 12h14"/> } @else { <path d="M7 7h10v10H7zM4 10v4M20 10v4M7 12h10"/> }</svg></span><div><strong>{{ activity.title }}</strong><small>{{ activity.type === 'RUTINA' ? 'Rutina' : 'Ejercicio' }} · {{ activity.occurredAt | date:'d MMM, HH:mm' }}</small></div></div> }</div> }
          @else { <div class="empty-compact activity-empty"><span class="empty-orbit" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 7h10v10H7zM4 10v4M20 10v4M7 12h10"/></svg></span><div><strong>Sin actividad registrada</strong><p>Crea tu primer ejercicio para comenzar.</p></div><a class="button button-secondary" routerLink="/app/exercises">Registrar ejercicio</a></div> }
        </article>
        <article class="panel"><div class="panel-heading"><div><h2>Accesos rápidos</h2><p>Lo que necesitas, a un clic</p></div></div><div class="quick-links"><a routerLink="/app/exercises"><span class="quick-icon"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14M7 7h10v10H7z"/></svg></span><div><strong>Registrar ejercicio</strong><small>Amplía tu biblioteca</small></div><b aria-hidden="true">›</b></a><a routerLink="/app/routines"><span class="quick-icon"><svg viewBox="0 0 24 24"><path d="M5 8v8M3 10v4M19 8v8M21 10v4M5 12h14"/></svg></span><div><strong>Gestionar rutinas</strong><small>Organiza tu entrenamiento</small></div><b aria-hidden="true">›</b></a><a routerLink="/app/profile"><span class="quick-icon"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3"/><path d="M5 20c.8-4 3.1-6 7-6s6.2 2 7 6"/></svg></span><div><strong>Editar perfil</strong><small>Actualiza tus datos</small></div><b aria-hidden="true">›</b></a></div></article>
      </section>
    }`
})
export class DashboardComponent {
  private readonly api = inject(FitbookService); readonly data = signal<Dashboard | null>(null); readonly loading = signal(true); readonly error = signal('');
  constructor() { this.load(); }
  firstName(): string { return this.data()?.user.name.split(' ')[0] || ''; }
  routineProgress(dashboard: Dashboard): number {
    return dashboard.routineCount ? Math.round(dashboard.activeRoutineCount * 100 / dashboard.routineCount) : 0;
  }
  load(): void { this.loading.set(true); this.error.set(''); this.api.dashboard().subscribe({ next: value => { this.data.set(value); this.loading.set(false); }, error: e => { this.error.set(errorMessage(e)); this.loading.set(false); } }); }
}
