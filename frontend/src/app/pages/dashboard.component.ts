import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FitbookService } from '../core/fitbook.service';
import { Dashboard } from '../core/models';
import { errorMessage } from '../core/api';

@Component({
  selector: 'app-dashboard', imports: [RouterLink, DatePipe],
  template: `
    <header class="page-header"><div><span class="eyebrow">Panel principal</span><h1>{{ data() ? 'Hola, ' + firstName() : 'Tu resumen' }}</h1><p>Revisa tu actividad y continúa organizando tus entrenamientos.</p></div><a class="button button-primary" routerLink="/app/routines">Nueva rutina</a></header>
    @if (loading()) { <div class="loading-state"><span class="spinner"></span> Cargando tu información…</div> }
    @if (error()) { <div class="alert alert-error">{{ error() }} <button type="button" (click)="load()">Reintentar</button></div> }
    @if (data(); as dashboard) {
      <section class="stats-grid">
        <article class="stat-card"><span>Rutinas</span><strong>{{ dashboard.routineCount }}</strong><small>{{ dashboard.activeRoutineCount }} activas</small></article>
        <article class="stat-card"><span>Ejercicios</span><strong>{{ dashboard.exerciseCount }}</strong><small>en tu biblioteca</small></article>
        <article class="stat-card stat-accent"><span>Estado</span><strong>{{ dashboard.routineCount ? 'En marcha' : 'Comienza hoy' }}</strong><small>{{ dashboard.routineCount ? 'Tu espacio está organizado' : 'Crea tu primera rutina' }}</small></article>
      </section>
      <section class="dashboard-grid">
        <article class="panel"><div class="panel-heading"><div><h2>Actividad reciente</h2><p>Últimos cambios en tus datos</p></div></div>
          @if (dashboard.recentActivities.length) { <div class="activity-list">@for (activity of dashboard.recentActivities; track activity.type + activity.title + activity.occurredAt) { <div><span class="activity-icon">{{ activity.type === 'RUTINA' ? 'R' : 'E' }}</span><div><strong>{{ activity.title }}</strong><small>{{ activity.type === 'RUTINA' ? 'Rutina' : 'Ejercicio' }} · {{ activity.occurredAt | date:'d MMM, HH:mm' }}</small></div></div> }</div> }
          @else { <div class="empty-compact"><span>◇</span><p>Aún no hay actividad. Registra un ejercicio para empezar.</p></div> }
        </article>
        <article class="panel"><div class="panel-heading"><div><h2>Accesos rápidos</h2><p>Lo que necesitas, a un clic</p></div></div><div class="quick-links"><a routerLink="/app/exercises"><span>＋</span><div><strong>Registrar ejercicio</strong><small>Amplía tu biblioteca</small></div><b>›</b></a><a routerLink="/app/routines"><span>▤</span><div><strong>Gestionar rutinas</strong><small>Organiza tu entrenamiento</small></div><b>›</b></a><a routerLink="/app/profile"><span>○</span><div><strong>Editar perfil</strong><small>Actualiza tus datos</small></div><b>›</b></a></div></article>
      </section>
    }`
})
export class DashboardComponent {
  private readonly api = inject(FitbookService); readonly data = signal<Dashboard | null>(null); readonly loading = signal(true); readonly error = signal('');
  constructor() { this.load(); }
  firstName(): string { return this.data()?.user.name.split(' ')[0] || ''; }
  load(): void { this.loading.set(true); this.error.set(''); this.api.dashboard().subscribe({ next: value => { this.data.set(value); this.loading.set(false); }, error: e => { this.error.set(errorMessage(e)); this.loading.set(false); } }); }
}
