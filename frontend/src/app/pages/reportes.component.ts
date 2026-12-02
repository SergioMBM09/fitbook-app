import { Component, computed, inject, signal } from '@angular/core';
import { errorMessage } from '../core/api';
import { Servicio, ServicioService } from '../core/servicio.service';
import {
  LucideActivity,
  LucideCalendarDays,
  LucideCircleCheck,
  LucideRefreshCw,
  LucideUsers,
} from '@lucide/angular';

@Component({
  selector: 'app-reportes',
  imports: [LucideActivity, LucideCalendarDays, LucideCircleCheck, LucideRefreshCw, LucideUsers],
  template: `
    <div class="sport-module">
      <header class="page-header sport-page-header">
        <div>
          <span class="sport-eyebrow">ADMINISTRACIÓN / REPORTES</span>
          <h1>Reportes de ocupación</h1>
          <p>Indicadores calculados con las reservas y capacidades registradas en el sistema.</p>
        </div>
        <button class="button button-secondary sport-refresh" type="button" (click)="cargar()" [disabled]="loading()">
          <svg lucideRefreshCw [size]="17" [strokeWidth]="2"></svg>
          {{ loading() ? 'Actualizando…' : 'Actualizar' }}
        </button>
      </header>

      @if (loading()) {
        <div class="loading-state"><span class="spinner"></span> Cargando datos de ocupación…</div>
      } @else if (error()) {
        <div class="alert alert-error sport-alert" role="alert">{{ error() }}</div>
        <section class="sport-empty-state" role="status">
          <span class="sport-empty-icon sport-error-icon"><svg lucideActivity [size]="26" [strokeWidth]="2"></svg></span>
          <h2>No se pudieron cargar los reportes</h2>
          <p>Comprueba la conexión con el servidor e inténtalo de nuevo.</p>
          <button class="button button-primary" type="button" (click)="cargar()">
            <svg lucideRefreshCw [size]="17" [strokeWidth]="2"></svg>
            Reintentar
          </button>
        </section>
      } @else if (!servicios().length) {
        <section class="sport-empty-state">
          <span class="sport-empty-icon"><svg lucideActivity [size]="26" [strokeWidth]="2"></svg></span>
          <h2>Aún no hay datos de ocupación</h2>
          <p>Los indicadores aparecerán cuando se registren servicios deportivos.</p>
        </section>
      } @else {
        <section class="sport-report-stats" aria-label="Indicadores de ocupación">
          <article class="stat-card sport-stat-card">
            <span class="sport-stat-icon"><svg lucideActivity [size]="20" [strokeWidth]="2"></svg></span>
            <div><span>Servicios deportivos</span><strong>{{ servicios().length }}</strong></div>
          </article>
          <article class="stat-card sport-stat-card">
            <span class="sport-stat-icon"><svg lucideCalendarDays [size]="20" [strokeWidth]="2"></svg></span>
            <div><span>Reservas realizadas</span><strong>{{ totalReservas() }}</strong></div>
          </article>
          <article class="stat-card sport-stat-card">
            <span class="sport-stat-icon"><svg lucideUsers [size]="20" [strokeWidth]="2"></svg></span>
            <div><span>Capacidad total</span><strong>{{ capacidadTotal() }}</strong></div>
          </article>
          <article class="stat-card sport-stat-card">
            <span class="sport-stat-icon"><svg lucideUsers [size]="20" [strokeWidth]="2"></svg></span>
            <div><span>Cupos disponibles</span><strong>{{ cuposDisponibles() }}</strong></div>
          </article>
          <article class="stat-card stat-accent sport-stat-card sport-global-occupancy">
            <span class="sport-stat-icon"><svg lucideCircleCheck [size]="20" [strokeWidth]="2"></svg></span>
            <div><span>Ocupación global</span><strong>{{ porcentajeGlobal() }}%</strong></div>
            <small>{{ totalReservas() }} de {{ capacidadTotal() }} lugares ocupados</small>
          </article>
        </section>

        <section class="panel sport-report-panel" aria-labelledby="occupancy-list-title">
          <div class="panel-heading">
            <div>
              <h2 id="occupancy-list-title">Ocupación por servicio</h2>
              <p>Actividades ordenadas de mayor a menor ocupación.</p>
            </div>
          </div>
          <div class="sport-report-list">
            @for (servicio of serviciosOrdenados(); track servicio.id) {
              <article class="sport-report-row">
                <div class="sport-report-row-heading">
                  <div class="sport-report-service">
                    <span class="sport-service-icon"><svg lucideActivity [size]="19" [strokeWidth]="2"></svg></span>
                    <div><strong>{{ servicio.nombre }}</strong><small>{{ servicio.reservados }} de {{ servicio.capacidad }} lugares ocupados · {{ servicio.cuposDisponibles }} disponibles</small></div>
                  </div>
                  <div class="sport-report-summary">
                    <strong>{{ porcentaje(servicio) }}%</strong>
                    @if (servicio.cuposDisponibles === 0) { <span class="sport-status sport-status-full">Aforo completo</span> }
                  </div>
                </div>
                <div class="sport-report-bar" role="progressbar" [attr.aria-label]="'Ocupación de ' + servicio.nombre"
                     [attr.aria-valuenow]="porcentaje(servicio)" aria-valuemin="0" aria-valuemax="100">
                  <span [style.width.%]="porcentaje(servicio)"></span>
                </div>
              </article>
            }
          </div>
        </section>
      }
    </div>
  `,
})
export class ReportesComponent {
  private readonly api = inject(ServicioService);
  protected readonly servicios = signal<Servicio[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly totalReservas = computed(() => this.servicios().reduce((total, servicio) => total + servicio.reservados, 0));
  protected readonly capacidadTotal = computed(() => this.servicios().reduce((total, servicio) => total + servicio.capacidad, 0));
  protected readonly cuposDisponibles = computed(() => this.servicios().reduce((total, servicio) => total + servicio.cuposDisponibles, 0));
  protected readonly porcentajeGlobal = computed(() => this.capacidadTotal()
    ? Math.round(this.totalReservas() * 100 / this.capacidadTotal()) : 0);
  protected readonly serviciosOrdenados = computed(() => [...this.servicios()]
    .sort((a, b) => this.porcentaje(b) - this.porcentaje(a) || a.nombre.localeCompare(b.nombre)));

  constructor() { this.cargar(); }

  protected cargar(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.listar().subscribe({
      next: (servicios) => { this.servicios.set(servicios); this.loading.set(false); },
      error: (e: unknown) => { this.error.set(errorMessage(e)); this.loading.set(false); },
    });
  }

  protected porcentaje(servicio: Servicio): number {
    return servicio.capacidad > 0 ? Math.min(100, Math.round(servicio.reservados * 100 / servicio.capacidad)) : 0;
  }
}
