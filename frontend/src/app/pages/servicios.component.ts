import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { errorMessage } from '../core/api';
import { Reserva, ReservaService } from '../core/reserva.service';
import { Servicio, ServicioPayload, ServicioService } from '../core/servicio.service';
import {
  LucideActivity,
  LucideCalendarDays,
  LucideCircleCheck,
  LucideClock,
  LucidePencil,
  LucidePlus,
  LucideRefreshCw,
  LucideSearch,
  LucideTrash2,
  LucideUsers,
  LucideX,
} from '@lucide/angular';

@Component({
  selector: 'app-servicios',
  imports: [
    ReactiveFormsModule,
    DecimalPipe,
    LucideActivity,
    LucideCalendarDays,
    LucideCircleCheck,
    LucideClock,
    LucidePencil,
    LucidePlus,
    LucideRefreshCw,
    LucideSearch,
    LucideTrash2,
    LucideUsers,
    LucideX,
  ],
  template: `
    <div class="sport-module">
      <header class="page-header sport-page-header">
        <div>
          <span class="sport-eyebrow">{{ auth.isAdmin() ? 'ADMINISTRACIÓN' : 'ENTRENAMIENTO' }}</span>
          <h1>Servicios deportivos</h1>
          <p>{{ auth.isAdmin() ? 'Administra la oferta de actividades y su capacidad.' : 'Encuentra una actividad, revisa sus cupos y reserva tu lugar.' }}</p>
        </div>
        <div class="sport-page-actions">
          @if (auth.isAdmin()) {
            <button class="button button-primary" type="button" (click)="nuevoServicio()">
              <svg lucidePlus [size]="18" [strokeWidth]="2"></svg>
              Nuevo servicio
            </button>
          }
          <button class="button button-secondary sport-refresh" type="button" (click)="cargar()" [disabled]="loading()">
            <svg lucideRefreshCw [size]="17" [strokeWidth]="2"></svg>
            {{ loading() ? 'Actualizando…' : 'Actualizar' }}
          </button>
        </div>
      </header>

      @if (success()) { <div class="alert alert-success sport-alert" role="status">{{ success() }}</div> }
      @if (actionError() && !deleteTarget()) { <div class="alert alert-error sport-alert" role="alert">{{ actionError() }}</div> }
      @if (error()) { <div class="alert alert-error sport-alert" role="alert">{{ error() }}</div> }

      @if (auth.isAdmin()) {
        <section class="panel sport-form-card" aria-labelledby="service-form-title">
          <div class="panel-heading">
            <div>
              <h2 id="service-form-title">{{ editing() ? 'Editar servicio' : 'Nuevo servicio' }}</h2>
              <p>Completa la información que se mostrará en el catálogo deportivo.</p>
            </div>
          </div>
          <form [formGroup]="form" (ngSubmit)="guardar()" novalidate>
            <div class="sport-form-grid">
              <div class="field">
                <label for="service-name">Nombre <span class="required-mark" aria-label="obligatorio">*</span></label>
                <input id="service-name" formControlName="nombre" maxlength="100" placeholder="Ej. Entrenamiento funcional" [attr.aria-invalid]="f.nombre.touched && f.nombre.invalid" />
                @if (f.nombre.touched && f.nombre.invalid) { <small class="field-error">Ingresa un nombre sin espacios en blanco únicamente (máximo 100 caracteres).</small> }
              </div>
              <div class="field">
                <label for="service-instructor">Instructor</label>
                <input id="service-instructor" formControlName="instructor" maxlength="100" placeholder="Nombre del instructor" />
              </div>
              <div class="field sport-field-wide">
                <label for="service-description">Descripción</label>
                <textarea id="service-description" formControlName="descripcion" rows="2" maxlength="500" placeholder="Describe brevemente la actividad"></textarea>
                @if (f.descripcion.touched && f.descripcion.invalid) { <small class="field-error">La descripción no puede superar 500 caracteres.</small> }
              </div>
              <div class="field">
                <label for="service-schedule">Horario</label>
                <input id="service-schedule" formControlName="horario" maxlength="100" placeholder="Ej. Lun y Mié · 7:00 p. m." />
              </div>
              <div class="field">
                <label for="service-capacity">Capacidad <span class="required-mark" aria-label="obligatorio">*</span></label>
                <input id="service-capacity" type="number" formControlName="capacidad" min="1" step="1" />
                @if (f.capacidad.touched && f.capacidad.invalid) { <small class="field-error">La capacidad debe ser al menos 1.</small> }
              </div>
              <div class="field">
                <label for="service-price">Precio (S/) <span class="required-mark" aria-label="obligatorio">*</span></label>
                <input id="service-price" type="number" formControlName="precio" min="0" step="0.01" />
                @if (f.precio.touched && f.precio.invalid) { <small class="field-error">Usa un precio entre 0 y 99 999 999, con máximo 2 decimales.</small> }
              </div>
            </div>
            <div class="sport-form-actions">
              <button class="button button-primary" type="submit" [disabled]="form.invalid || saving()">
                {{ saving() ? 'Guardando…' : editing() ? 'Guardar cambios' : 'Crear servicio' }}
              </button>
              @if (editing()) {
                <button class="button button-secondary" type="button" (click)="cancelarEdicion()">Cancelar edición</button>
              }
            </div>
          </form>
        </section>
      } @else if (!loading() && !error()) {
        <section class="sport-stats-grid" aria-label="Resumen de actividades">
          <article class="stat-card sport-stat-card">
            <span class="sport-stat-icon"><svg lucideActivity [size]="20" [strokeWidth]="2"></svg></span>
            <div><span>Actividades disponibles</span><strong>{{ actividadesDisponibles() }}</strong></div>
          </article>
          <article class="stat-card sport-stat-card">
            <span class="sport-stat-icon"><svg lucideUsers [size]="20" [strokeWidth]="2"></svg></span>
            <div><span>Cupos disponibles</span><strong>{{ cuposDisponibles() }}</strong></div>
          </article>
          <article class="stat-card sport-stat-card">
            <span class="sport-stat-icon"><svg lucideCalendarDays [size]="20" [strokeWidth]="2"></svg></span>
            <div><span>Mis reservas</span><strong>{{ reservasUsuario().length }}</strong></div>
          </article>
        </section>
      }

      <section class="sport-content" aria-labelledby="services-list-title">
        <div class="sport-section-heading">
          <div>
            <h2 id="services-list-title">{{ auth.isAdmin() ? 'Servicios registrados' : 'Explora las actividades' }}</h2>
            <p>{{ auth.isAdmin() ? 'Revisa la capacidad y gestiona las actividades publicadas.' : 'Consulta instructores, horarios y disponibilidad actual.' }}</p>
          </div>
        </div>

        @if (!auth.isAdmin() && !loading() && !error()) {
          <label class="sport-search">
            <svg lucideSearch [size]="18" [strokeWidth]="2" aria-hidden="true"></svg>
            <input type="search" [value]="searchTerm()" (input)="actualizarBusqueda($event)" placeholder="Buscar por actividad o instructor" aria-label="Buscar servicios por actividad o instructor" />
          </label>
        }

        @if (loading()) {
          <div class="loading-state"><span class="spinner"></span> Cargando servicios…</div>
        } @else if (error()) {
          <section class="sport-empty-state" role="status">
            <span class="sport-empty-icon sport-error-icon"><svg lucideActivity [size]="26" [strokeWidth]="2"></svg></span>
            <h2>No se pudieron cargar los servicios</h2>
            <p>Comprueba tu conexión e inténtalo de nuevo.</p>
            <button class="button button-primary" type="button" (click)="cargar()">
              <svg lucideRefreshCw [size]="17" [strokeWidth]="2"></svg>
              Reintentar
            </button>
          </section>
        } @else if (!servicios().length) {
          <section class="sport-empty-state">
            <span class="sport-empty-icon"><svg lucideActivity [size]="26" [strokeWidth]="2"></svg></span>
            <h2>{{ auth.isAdmin() ? 'Aún no hay servicios' : 'Aún no hay actividades disponibles' }}</h2>
            <p>{{ auth.isAdmin() ? 'Crea el primer servicio para publicarlo en el catálogo.' : 'Las nuevas actividades aparecerán aquí cuando estén disponibles.' }}</p>
            @if (auth.isAdmin()) {
              <button class="button button-primary" type="button" (click)="nuevoServicio()">
                <svg lucidePlus [size]="18" [strokeWidth]="2"></svg>
                Crear servicio
              </button>
            }
          </section>
        } @else if (!auth.isAdmin() && !serviciosFiltrados().length) {
          <section class="sport-empty-state">
            <span class="sport-empty-icon"><svg lucideSearch [size]="26" [strokeWidth]="2"></svg></span>
            <h2>No encontramos actividades</h2>
            <p>Prueba con otro nombre o instructor.</p>
            <button class="button button-secondary" type="button" (click)="searchTerm.set('')">Limpiar búsqueda</button>
          </section>
        } @else if (auth.isAdmin()) {
          <div class="sport-table-wrap">
            <table class="sport-admin-table">
              <thead><tr><th>Servicio</th><th>Instructor y horario</th><th>Ocupación</th><th>Precio</th><th><span class="visually-hidden">Acciones</span></th></tr></thead>
              <tbody>
                @for (servicio of servicios(); track servicio.id) {
                  <tr>
                    <td data-label="Servicio"><strong>{{ servicio.nombre }}</strong><small>{{ servicio.descripcion || 'Sin descripción' }}</small></td>
                    <td data-label="Instructor y horario"><span>{{ servicio.instructor || 'Instructor por confirmar' }}</span><small>{{ servicio.horario || 'Horario por confirmar' }}</small></td>
                    <td data-label="Ocupación">
                      <div class="sport-table-occupancy">
                        <div class="sport-occupancy" role="progressbar" [attr.aria-label]="'Ocupación de ' + servicio.nombre" [attr.aria-valuenow]="porcentaje(servicio)" aria-valuemin="0" aria-valuemax="100">
                          <span [style.width.%]="porcentaje(servicio)"></span>
                        </div>
                        <small>{{ servicio.reservados }}/{{ servicio.capacidad }} · {{ servicio.cuposDisponibles }} libres</small>
                      </div>
                    </td>
                    <td data-label="Precio">{{ servicio.precio ? ('S/ ' + (servicio.precio | number:'1.2-2')) : 'Gratis' }}</td>
                    <td data-label="Acciones">
                      <div class="sport-table-actions">
                        <button class="icon-button" type="button" title="Editar servicio" aria-label="Editar {{ servicio.nombre }}" (click)="editar(servicio)"><svg lucidePencil [size]="17" [strokeWidth]="2"></svg></button>
                        <button class="icon-button danger" type="button" title="Eliminar servicio" aria-label="Eliminar {{ servicio.nombre }}" [disabled]="saving()" (click)="solicitarEliminacion(servicio)"><svg lucideTrash2 [size]="17" [strokeWidth]="2"></svg></button>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else {
          <div class="sport-service-grid">
            @for (servicio of serviciosFiltrados(); track servicio.id) {
              <article class="sport-service-card">
                <div class="sport-service-card-top">
                  <span class="sport-service-icon"><svg lucideActivity [size]="22" [strokeWidth]="2"></svg></span>
                  @if (servicioReservado(servicio.id)) {
                    <span class="sport-status sport-status-booked"><svg lucideCircleCheck [size]="15" [strokeWidth]="2"></svg> Reservado</span>
                  } @else if (servicio.cuposDisponibles === 0) {
                    <span class="sport-status sport-status-full">Aforo completo</span>
                  } @else {
                    <span class="sport-status">Disponible</span>
                  }
                </div>
                <div class="sport-service-title">
                  <h3>{{ servicio.nombre }}</h3>
                  <span class="sport-price">{{ servicio.precio ? ('S/ ' + (servicio.precio | number:'1.2-2')) : 'Gratis' }}</span>
                </div>
                <p class="sport-description">{{ servicio.descripcion || 'Actividad deportiva FitBook.' }}</p>
                <dl class="sport-details">
                  <div><dt><svg lucideUsers [size]="16" [strokeWidth]="2"></svg> Instructor</dt><dd>{{ servicio.instructor || 'Por confirmar' }}</dd></div>
                  <div><dt><svg lucideClock [size]="16" [strokeWidth]="2"></svg> Horario</dt><dd>{{ servicio.horario || 'Por confirmar' }}</dd></div>
                  <div><dt><svg lucideCalendarDays [size]="16" [strokeWidth]="2"></svg> Cupos disponibles</dt><dd>{{ servicio.cuposDisponibles }} de {{ servicio.capacidad }}</dd></div>
                </dl>
                <div class="sport-occupancy-copy"><span>Ocupación</span><strong>{{ porcentaje(servicio) }}%</strong></div>
                <div class="sport-occupancy" role="progressbar" [attr.aria-label]="'Ocupación de ' + servicio.nombre" [attr.aria-valuenow]="porcentaje(servicio)" aria-valuemin="0" aria-valuemax="100">
                  <span [style.width.%]="porcentaje(servicio)"></span>
                </div>
                <button class="button button-primary sport-book-button" type="button"
                        [disabled]="servicioReservado(servicio.id) || servicio.cuposDisponibles === 0 || bookingId() !== null"
                        (click)="reservar(servicio)">
                  @if (bookingId() === servicio.id) { Reservando… }
                  @else if (servicioReservado(servicio.id)) { <svg lucideCircleCheck [size]="17" [strokeWidth]="2"></svg> Ya tienes una reserva }
                  @else if (servicio.cuposDisponibles === 0) { Aforo completo }
                  @else { Reservar actividad }
                </button>
              </article>
            }
          </div>
        }
      </section>

      @if (deleteTarget(); as target) {
        <div class="modal-backdrop" (click)="cerrarEliminacion()"></div>
        <section class="modal sport-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="delete-service-title">
          <div class="modal-head">
            <div><span class="sport-eyebrow">CONFIRMACIÓN</span><h2 id="delete-service-title">Eliminar servicio</h2></div>
            <button class="icon-button" type="button" aria-label="Cerrar" (click)="cerrarEliminacion()"><svg lucideX [size]="18" [strokeWidth]="2"></svg></button>
          </div>
          <p>¿Deseas eliminar <strong>{{ target.nombre }}</strong>? Los servicios con reservas activas no se pueden eliminar.</p>
          @if (actionError()) { <div class="alert alert-error sport-alert" role="alert">{{ actionError() }}</div> }
          <div class="modal-actions">
            <button class="button button-secondary" type="button" (click)="cerrarEliminacion()">Conservar servicio</button>
            <button class="button button-danger" type="button" [disabled]="saving()" (click)="confirmarEliminacion()">
              <svg lucideTrash2 [size]="17" [strokeWidth]="2"></svg>
              {{ saving() ? 'Eliminando…' : 'Eliminar servicio' }}
            </button>
          </div>
        </section>
      }
    </div>
  `,
})
export class ServiciosComponent {
  protected readonly auth = inject(AuthService);
  private readonly api = inject(ServicioService);
  private readonly reservasApi = inject(ReservaService);
  private readonly fb = inject(FormBuilder);
  protected readonly servicios = signal<Servicio[]>([]);
  protected readonly reservasUsuario = signal<Reserva[]>([]);
  protected readonly editing = signal<Servicio | null>(null);
  protected readonly deleteTarget = signal<Servicio | null>(null);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly bookingId = signal<number | null>(null);
  protected readonly error = signal('');
  protected readonly actionError = signal('');
  protected readonly success = signal('');
  protected readonly searchTerm = signal('');
  protected readonly reservedServiceIds = computed(() => new Set(this.reservasUsuario().map((reserva) => reserva.servicioId)));
  protected readonly actividadesDisponibles = computed(() => this.servicios().filter((servicio) => servicio.cuposDisponibles > 0).length);
  protected readonly cuposDisponibles = computed(() => this.servicios().reduce((total, servicio) => total + servicio.cuposDisponibles, 0));
  protected readonly serviciosFiltrados = computed(() => {
    const term = this.searchTerm().trim().toLocaleLowerCase();
    return this.servicios().filter((servicio) => !term
      || servicio.nombre.toLocaleLowerCase().includes(term)
      || (servicio.instructor || '').toLocaleLowerCase().includes(term));
  });
  protected readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(100), Validators.pattern(/\S/)]],
    descripcion: ['', Validators.maxLength(500)],
    instructor: ['', Validators.maxLength(100)],
    horario: ['', Validators.maxLength(100)],
    capacidad: [1, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
    precio: [0, [Validators.required, Validators.min(0), Validators.max(99999999), Validators.pattern(/^\d{1,8}(\.\d{1,2})?$/)]],
  });
  protected get f() { return this.form.controls; }

  constructor() { this.cargar(); }

  protected cargar(): void {
    this.loading.set(true);
    this.error.set('');
    this.actionError.set('');
    forkJoin({
      servicios: this.api.listar(),
      reservas: this.auth.isAdmin() ? of([] as Reserva[]) : this.reservasApi.listar(),
    }).subscribe({
      next: ({ servicios, reservas }) => {
        this.servicios.set(servicios);
        this.reservasUsuario.set(reservas);
        this.loading.set(false);
      },
      error: (e: unknown) => { this.error.set(errorMessage(e)); this.loading.set(false); },
    });
  }

  protected porcentaje(servicio: Servicio): number {
    return servicio.capacidad > 0 ? Math.min(100, Math.round(servicio.reservados * 100 / servicio.capacidad)) : 0;
  }

  protected servicioReservado(id: number): boolean {
    return this.reservedServiceIds().has(id);
  }

  protected actualizarBusqueda(event: Event): void {
    if (event.target instanceof HTMLInputElement) this.searchTerm.set(event.target.value);
  }

  protected nuevoServicio(): void {
    this.cancelarEdicion();
    document.getElementById('service-form-title')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  protected guardar(): void {
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }
    const current = this.editing();
    const payload: ServicioPayload = this.form.getRawValue();
    this.saving.set(true);
    this.actionError.set('');
    this.success.set('');
    const request = current ? this.api.actualizar(current.id, payload) : this.api.crear(payload);
    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.cancelarEdicion();
        this.success.set(current ? 'Servicio actualizado correctamente.' : 'Servicio creado correctamente.');
        this.cargar();
      },
      error: (e: unknown) => { this.actionError.set(errorMessage(e)); this.saving.set(false); },
    });
  }

  protected editar(servicio: Servicio): void {
    this.editing.set(servicio);
    this.form.patchValue({
      nombre: servicio.nombre,
      descripcion: servicio.descripcion || '',
      instructor: servicio.instructor || '',
      horario: servicio.horario || '',
      capacidad: servicio.capacidad,
      precio: servicio.precio,
    });
    document.getElementById('service-form-title')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    this.actionError.set('');
    this.success.set('');
  }

  protected cancelarEdicion(): void {
    this.editing.set(null);
    this.form.reset({ nombre: '', descripcion: '', instructor: '', horario: '', capacidad: 1, precio: 0 });
    this.actionError.set('');
  }

  protected solicitarEliminacion(servicio: Servicio): void {
    this.deleteTarget.set(servicio);
    this.actionError.set('');
  }

  protected cerrarEliminacion(): void {
    if (!this.saving()) this.deleteTarget.set(null);
  }

  protected confirmarEliminacion(): void {
    const servicio = this.deleteTarget();
    if (!servicio || this.saving()) return;
    this.saving.set(true);
    this.actionError.set('');
    this.success.set('');
    this.api.eliminar(servicio.id).subscribe({
      next: () => {
        this.saving.set(false);
        this.deleteTarget.set(null);
        this.success.set('Servicio eliminado correctamente.');
        this.cargar();
      },
      error: (e: unknown) => { this.actionError.set(errorMessage(e)); this.saving.set(false); },
    });
  }

  protected reservar(servicio: Servicio): void {
    if (servicio.cuposDisponibles < 1 || this.servicioReservado(servicio.id) || this.bookingId() !== null) return;
    if (!window.confirm(`¿Confirmar tu reserva para "${servicio.nombre}"?`)) return;
    this.bookingId.set(servicio.id);
    this.actionError.set('');
    this.success.set('');
    this.reservasApi.crear(servicio.id).subscribe({
      next: (reserva) => {
        this.reservasUsuario.update((reservas) => [...reservas, reserva]);
        this.bookingId.set(null);
        this.success.set('Reserva confirmada. Puedes consultarla en “Mis reservas”.');
        this.cargar();
      },
      error: (e: unknown) => { this.actionError.set(errorMessage(e)); this.bookingId.set(null); },
    });
  }
}
