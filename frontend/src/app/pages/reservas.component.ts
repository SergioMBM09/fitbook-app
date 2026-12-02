import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { errorMessage } from '../core/api';
import { Reserva, ReservaService } from '../core/reserva.service';
import { Servicio, ServicioService } from '../core/servicio.service';
import {
  LucideCalendarDays,
  LucideCircleCheck,
  LucideClock,
  LucideDumbbell,
  LucideRefreshCw,
  LucideTrash2,
  LucideUsers,
  LucideX,
} from '@lucide/angular';

@Component({
  selector: 'app-reservas',
  imports: [
    DatePipe,
    DecimalPipe,
    RouterLink,
    LucideCalendarDays,
    LucideCircleCheck,
    LucideClock,
    LucideDumbbell,
    LucideRefreshCw,
    LucideTrash2,
    LucideUsers,
    LucideX,
  ],
  template: `
    <div class="sport-module">
      <header class="page-header sport-page-header">
        <div>
          <span class="sport-eyebrow">MI ACTIVIDAD</span>
          <h1>Mis reservas</h1>
          <p>Consulta tus actividades reservadas y gestiona tus próximos entrenamientos.</p>
        </div>
        <button class="button button-secondary sport-refresh" type="button" (click)="cargar()" [disabled]="loading()">
          <svg lucideRefreshCw [size]="17" [strokeWidth]="2"></svg>
          {{ loading() ? 'Actualizando…' : 'Actualizar' }}
        </button>
      </header>

      @if (success()) { <div class="alert alert-success sport-alert" role="status">{{ success() }}</div> }
      @if (actionError() && !cancelTarget()) { <div class="alert alert-error sport-alert" role="alert">{{ actionError() }}</div> }
      @if (error()) { <div class="alert alert-error sport-alert" role="alert">{{ error() }}</div> }

      @if (loading()) {
        <div class="loading-state"><span class="spinner"></span> Cargando tus reservas…</div>
      } @else if (error()) {
        <section class="sport-empty-state" role="status">
          <span class="sport-empty-icon sport-error-icon"><svg lucideCalendarDays [size]="26" [strokeWidth]="2"></svg></span>
          <h2>No se pudieron cargar tus reservas</h2>
          <p>Comprueba tu conexión e inténtalo de nuevo.</p>
          <button class="button button-primary" type="button" (click)="cargar()">
            <svg lucideRefreshCw [size]="17" [strokeWidth]="2"></svg>
            Reintentar
          </button>
        </section>
      } @else {
        <section class="sport-stats-grid" aria-label="Resumen de mis reservas">
          <article class="stat-card sport-stat-card">
            <span class="sport-stat-icon"><svg lucideCalendarDays [size]="20" [strokeWidth]="2"></svg></span>
            <div><span>Reservas activas</span><strong>{{ reservasActivas() }}</strong></div>
          </article>
          <article class="stat-card sport-stat-card">
            <span class="sport-stat-icon"><svg lucideDumbbell [size]="20" [strokeWidth]="2"></svg></span>
            <div><span>Actividades distintas</span><strong>{{ actividadesDistintas() }}</strong></div>
          </article>
          <article class="stat-card sport-stat-card">
            <span class="sport-stat-icon"><svg lucideClock [size]="20" [strokeWidth]="2"></svg></span>
            <div class="sport-stat-date">
              <span>Reserva más reciente</span>
              <strong>{{ reservaMasReciente() ? (reservaMasReciente() | date:'dd/MM/yyyy') : '—' }}</strong>
            </div>
          </article>
        </section>

        @if (reservas().length) {
          <section class="sport-content" aria-labelledby="my-reservations-title">
            <div class="sport-section-heading">
              <div><h2 id="my-reservations-title">Tus actividades</h2><p>{{ reservas().length }} {{ reservas().length === 1 ? 'reserva activa' : 'reservas activas' }}</p></div>
            </div>
            <div class="sport-reservation-grid">
              @for (reserva of reservas(); track reserva.id) {
                <article class="sport-reservation-card">
                  <div class="sport-service-card-top">
                    <span class="sport-service-icon"><svg lucideDumbbell [size]="22" [strokeWidth]="2"></svg></span>
                    <span class="sport-status sport-status-booked"><svg lucideCircleCheck [size]="15" [strokeWidth]="2"></svg> Activa</span>
                  </div>
                  <div class="sport-service-title">
                    <h2>{{ reserva.servicioNombre }}</h2>
                    <span class="sport-price">{{ reserva.precio ? ('S/ ' + (reserva.precio | number:'1.2-2')) : 'Gratis' }}</span>
                  </div>
                  @if (servicioDe(reserva); as servicio) {
                    <p class="sport-description">{{ servicio.descripcion || 'Actividad deportiva FitBook.' }}</p>
                  }
                  <dl class="sport-details">
                    <div><dt><svg lucideUsers [size]="16" [strokeWidth]="2"></svg> Instructor</dt><dd>{{ servicioDe(reserva)?.instructor || 'Por confirmar' }}</dd></div>
                    <div><dt><svg lucideClock [size]="16" [strokeWidth]="2"></svg> Horario</dt><dd>{{ servicioDe(reserva)?.horario || 'Por confirmar' }}</dd></div>
                    <div><dt><svg lucideCalendarDays [size]="16" [strokeWidth]="2"></svg> Reserva realizada</dt><dd>{{ reserva.creadaEn | date:'dd/MM/yyyy · HH:mm' }}</dd></div>
                  </dl>
                  <button class="button button-danger sport-cancel-button" type="button" [disabled]="cancellingId() === reserva.id" (click)="solicitarCancelacion(reserva)">
                    <svg lucideTrash2 [size]="17" [strokeWidth]="2"></svg>
                    Cancelar reserva
                  </button>
                </article>
              }
            </div>
          </section>
        } @else {
          <section class="sport-empty-state">
            <span class="sport-empty-icon"><svg lucideCalendarDays [size]="26" [strokeWidth]="2"></svg></span>
            <h2>Aún no tienes reservas</h2>
            <p>Explora las actividades disponibles y encuentra tu próximo entrenamiento.</p>
            <a class="button button-primary" routerLink="/app/services">
              <svg lucideDumbbell [size]="17" [strokeWidth]="2"></svg>
              Explorar servicios
            </a>
          </section>
        }
      }

      @if (cancelTarget(); as reserva) {
        <div class="modal-backdrop" (click)="cerrarCancelacion()"></div>
        <section class="modal sport-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="cancel-reservation-title">
          <div class="modal-head">
            <div><span class="sport-eyebrow">CONFIRMACIÓN</span><h2 id="cancel-reservation-title">Cancelar reserva</h2></div>
            <button class="icon-button" type="button" aria-label="Cerrar" (click)="cerrarCancelacion()"><svg lucideX [size]="18" [strokeWidth]="2"></svg></button>
          </div>
          <p>¿Quieres cancelar tu lugar en <strong>{{ reserva.servicioNombre }}</strong>? El cupo volverá a estar disponible.</p>
          @if (actionError()) { <div class="alert alert-error sport-alert" role="alert">{{ actionError() }}</div> }
          <div class="modal-actions">
            <button class="button button-secondary" type="button" (click)="cerrarCancelacion()">Mantener reserva</button>
            <button class="button button-danger" type="button" [disabled]="cancellingId() === reserva.id" (click)="confirmarCancelacion()">
              <svg lucideTrash2 [size]="17" [strokeWidth]="2"></svg>
              {{ cancellingId() === reserva.id ? 'Cancelando…' : 'Confirmar cancelación' }}
            </button>
          </div>
        </section>
      }
    </div>
  `,
})
export class ReservasComponent {
  private readonly api = inject(ReservaService);
  private readonly servicioApi = inject(ServicioService);
  protected readonly reservas = signal<Reserva[]>([]);
  protected readonly servicios = signal<Servicio[]>([]);
  protected readonly loading = signal(true);
  protected readonly cancellingId = signal<number | null>(null);
  protected readonly cancelTarget = signal<Reserva | null>(null);
  protected readonly error = signal('');
  protected readonly actionError = signal('');
  protected readonly success = signal('');
  protected readonly reservasActivas = computed(() => this.reservas().length);
  protected readonly actividadesDistintas = computed(() => new Set(this.reservas().map((reserva) => reserva.servicioId)).size);
  protected readonly reservaMasReciente = computed(() => this.reservas()
    .map((reserva) => reserva.creadaEn)
    .sort((a, b) => b.localeCompare(a))[0] || null);

  constructor() { this.cargar(); }

  protected cargar(): void {
    this.loading.set(true);
    this.error.set('');
    this.actionError.set('');
    forkJoin({
      reservas: this.api.listar(),
      servicios: this.servicioApi.listar(),
    }).subscribe({
      next: ({ reservas, servicios }) => {
        this.reservas.set(reservas);
        this.servicios.set(servicios);
        this.loading.set(false);
      },
      error: (e: unknown) => { this.error.set(errorMessage(e)); this.loading.set(false); },
    });
  }

  protected servicioDe(reserva: Reserva): Servicio | undefined {
    return this.servicios().find((servicio) => servicio.id === reserva.servicioId);
  }

  protected solicitarCancelacion(reserva: Reserva): void {
    this.actionError.set('');
    this.cancelTarget.set(reserva);
  }

  protected cerrarCancelacion(): void {
    if (this.cancellingId() === null) this.cancelTarget.set(null);
  }

  protected confirmarCancelacion(): void {
    const reserva = this.cancelTarget();
    if (!reserva || this.cancellingId() !== null) return;
    this.cancellingId.set(reserva.id);
    this.actionError.set('');
    this.success.set('');
    this.api.cancelar(reserva.id).subscribe({
      next: () => {
        this.reservas.update((reservas) => reservas.filter((item) => item.id !== reserva.id));
        this.cancellingId.set(null);
        this.cancelTarget.set(null);
        this.success.set('Reserva cancelada; el cupo quedó disponible.');
        this.cargar();
      },
      error: (e: unknown) => { this.actionError.set(errorMessage(e)); this.cancellingId.set(null); },
    });
  }
}
