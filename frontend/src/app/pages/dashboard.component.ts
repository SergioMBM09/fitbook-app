import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FitbookService } from '../core/fitbook.service';
import { Dashboard } from '../core/models';
import { errorMessage } from '../core/api';
import { ReservaService } from '../core/reserva.service';
import {
  LucidePlus,
  LucideDumbbell,
  LucideActivity,
  LucideTarget,
  LucideTrendingUp,
  LucideZap,
  LucideChevronRight,
  LucideClipboardList,
  LucideUserRound,
  LucideTicketCheck,
} from '@lucide/angular';

@Component({
  selector: 'app-dashboard',
  imports: [
    RouterLink,
    DatePipe,
    LucidePlus,
    LucideDumbbell,
    LucideActivity,
    LucideTarget,
    LucideTrendingUp,
    LucideZap,
    LucideChevronRight,
    LucideClipboardList,
    LucideUserRound,
    LucideTicketCheck,
  ],
  template: `
    <section class="dashboard-hero">
      <div class="dashboard-hero-copy"><span class="dashboard-kicker">PANEL PRINCIPAL</span><h1>{{ data() ? 'Hola, ' + firstName() : 'Tu resumen' }}</h1><p>Tu siguiente avance comienza con una rutina clara y consistente.</p><a class="button lime-button" routerLink="/app/routines"><svg lucidePlus [size]="20" [strokeWidth]="2"></svg><span>Nueva rutina</span></a></div>
      <div class="hero-athlete" aria-hidden="true"><div class="hero-ring"><svg viewBox="0 0 220 220"><circle cx="110" cy="110" r="82"/><circle cx="110" cy="110" r="82"/></svg><div class="hero-dumbbell"><svg lucideDumbbell [size]="72" [strokeWidth]="2"></svg></div></div></div>
    </section>
    @if (loading()) { <div class="loading-state"><span class="spinner"></span> Cargando tu información…</div> }
    @if (error()) { <div class="alert alert-error">{{ error() }} <button type="button" (click)="load()">Reintentar</button></div> }
    @if (data(); as dashboard) {
      <section class="stats-grid">
        <article class="stat-card"><div class="stat-card-top"><div><span>Rutinas</span><strong>{{ dashboard.routineCount }}</strong></div><span class="stat-icon"><svg lucideClipboardList [size]="26" [strokeWidth]="2"></svg></span></div><small>{{ dashboard.activeRoutineCount }} activas</small></article>
        <article class="stat-card"><div class="stat-card-top"><div><span>Ejercicios</span><strong>{{ dashboard.exerciseCount }}</strong></div><span class="stat-icon"><svg lucideDumbbell [size]="26" [strokeWidth]="2"></svg></span></div><small>en tu biblioteca</small></article>
        <article class="stat-card stat-accent"><div class="stat-card-top"><div><span>Estado</span><strong>{{ dashboard.routineCount ? 'En marcha' : 'Comienza hoy' }}</strong></div><span class="stat-icon lime"><svg lucideTarget [size]="26" [strokeWidth]="2"></svg></span></div><small>{{ dashboard.routineCount ? dashboard.activeRoutineCount + ' rutinas activas' : 'Crea tu primera rutina' }}</small></article>
        <article class="stat-card"><div class="stat-card-top"><div><span>Reservas</span><strong>{{ reservationCount() ?? '—' }}</strong></div><span class="stat-icon"><svg lucideTicketCheck [size]="26" [strokeWidth]="2"></svg></span></div><small>{{ reservationCount() === 1 ? 'actividad reservada' : 'actividades reservadas' }}</small></article>
        @if (reservationError()) { <p class="alert alert-error">{{ reservationError() }}</p> }
      </section>
      <section class="progress-strip"><div class="progress-ring" [style.--progress]="routineProgress(dashboard) + '%'" aria-label="Progreso de planificación: {{ routineProgress(dashboard) }}%"><span>{{ routineProgress(dashboard) }}%</span></div><div class="progress-copy"><strong><svg lucideTrendingUp [size]="16" [strokeWidth]="2"></svg> Progreso de planificación</strong><small>{{ dashboard.routineCount ? dashboard.activeRoutineCount + ' de ' + dashboard.routineCount + ' rutinas activas' : 'Aún no hay rutinas registradas' }}</small></div><a class="progress-action" routerLink="/app/routines" aria-label="Gestionar progreso de rutinas">Ver rutinas <svg lucideChevronRight [size]="18" [strokeWidth]="2"></svg></a></section>
      <section class="dashboard-grid">
        <article class="panel"><div class="panel-heading"><div><h2>Actividad reciente</h2><p>Últimos cambios en tus datos</p></div></div>
          @if (dashboard.recentActivities.length) { <div class="activity-list">@for (activity of dashboard.recentActivities; track activity.type + activity.title + activity.occurredAt) { <div><span class="activity-icon">@if (activity.type === 'RUTINA') { <svg lucideClipboardList [size]="20" [strokeWidth]="2"></svg> } @else { <svg lucideActivity [size]="20" [strokeWidth]="2"></svg> }</span><div><strong>{{ activity.title }}</strong><small>{{ activity.type === 'RUTINA' ? 'Rutina' : 'Ejercicio' }} · {{ activity.occurredAt | date:'d MMM, HH:mm' }}</small></div></div> }</div> }
          @else { <div class="empty-compact activity-empty"><span class="empty-orbit" aria-hidden="true"><svg lucideActivity [size]="24" [strokeWidth]="2"></svg></span><div><strong>Sin actividad registrada</strong><p>Crea tu primer ejercicio para comenzar.</p></div><a class="button button-secondary" routerLink="/app/exercises">Registrar ejercicio</a></div> }
        </article>
        <article class="panel"><div class="panel-heading"><div><h2><svg lucideZap [size]="20" [strokeWidth]="2"></svg> Accesos rápidos</h2><p>Lo que necesitas, a un clic</p></div></div><div class="quick-links"><a routerLink="/app/exercises"><span class="quick-icon"><svg lucideDumbbell [size]="22" [strokeWidth]="2"></svg></span><div><strong>Registrar ejercicio</strong><small>Amplía tu biblioteca</small></div><svg lucideChevronRight [size]="18" [strokeWidth]="2"></svg></a><a routerLink="/app/routines"><span class="quick-icon"><svg lucideClipboardList [size]="22" [strokeWidth]="2"></svg></span><div><strong>Gestionar rutinas</strong><small>Organiza tu entrenamiento</small></div><svg lucideChevronRight [size]="18" [strokeWidth]="2"></svg></a><a routerLink="/app/services"><span class="quick-icon"><svg lucideTarget [size]="22" [strokeWidth]="2"></svg></span><div><strong>Reservar servicio</strong><small>Descubre actividades deportivas</small></div><svg lucideChevronRight [size]="18" [strokeWidth]="2"></svg></a><a routerLink="/app/reservations"><span class="quick-icon"><svg lucideClipboardList [size]="22" [strokeWidth]="2"></svg></span><div><strong>Mis reservas</strong><small>{{ reservationCount() }} actividades confirmadas</small></div><svg lucideChevronRight [size]="18" [strokeWidth]="2"></svg></a><a routerLink="/app/profile"><span class="quick-icon"><svg lucideUserRound [size]="22" [strokeWidth]="2"></svg></span><div><strong>Editar perfil</strong><small>Actualiza tus datos</small></div><svg lucideChevronRight [size]="18" [strokeWidth]="2"></svg></a></div></article>
      </section>
    }`
})
export class DashboardComponent {
  private readonly api = inject(FitbookService);
  private readonly reservationApi = inject(ReservaService);
  readonly data = signal<Dashboard | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly reservationCount = signal<number | null>(null);
  readonly reservationError = signal('');
  constructor() { this.load(); this.loadReservationCount(); }
  firstName(): string { return this.data()?.user.name.split(' ')[0] || ''; }
  routineProgress(dashboard: Dashboard): number {
    return dashboard.routineCount ? Math.round(dashboard.activeRoutineCount * 100 / dashboard.routineCount) : 0;
  }
  load(): void { this.loading.set(true); this.error.set(''); this.api.dashboard().subscribe({ next: value => { this.data.set(value); this.loading.set(false); }, error: e => { this.error.set(errorMessage(e)); this.loading.set(false); } }); }
  private loadReservationCount(): void {
    this.reservationApi.listar().subscribe({
      next: reservas => { this.reservationCount.set(reservas.length); this.reservationError.set(''); },
      error: e => this.reservationError.set(errorMessage(e)),
    });
  }
}
