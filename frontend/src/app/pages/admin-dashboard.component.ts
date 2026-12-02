
import {
  Component,
  computed,
  inject,
  signal
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { FitbookService } from '../core/fitbook.service';
import { UserProfile } from '../core/models';
import { errorMessage } from '../core/api';
import { Servicio, ServicioService } from '../core/servicio.service';
import { forkJoin } from 'rxjs';
import {
  LucideActivity,
  LucideCalendarDays,
  LucideChartNoAxesCombined,
  LucideShieldCheck,
  LucideTicketCheck,
  LucideUserRound,
  LucideUsers,
} from '@lucide/angular';

@Component({
  selector: 'app-admin-dashboard',
  imports: [
    RouterLink,
    LucideActivity,
    LucideCalendarDays,
    LucideChartNoAxesCombined,
    LucideShieldCheck,
    LucideTicketCheck,
    LucideUserRound,
    LucideUsers,
  ],
  template: `
    <header class="admin-page-heading">
      <span class="admin-eyebrow">FITBOOK / ADMINISTRACIÓN</span>
      <h1>Panel de control</h1>
      <p>
        Supervisa las cuentas registradas y gestiona
        los usuarios de la plataforma.
      </p>
    </header>

    @if (loading()) {
      <div class="admin-card">
        Cargando estadísticas…
      </div>
    } @else {

      @if (error()) {
        <div class="alert alert-error">
          {{ error() }}
          <button type="button" (click)="load()">
            Reintentar
          </button>
        </div>
      } @else {

        <section class="admin-stat-sections" aria-label="Indicadores administrativos">
          <section class="admin-stat-section" aria-labelledby="admin-user-stats-title">
            <header class="admin-stat-section-heading">
              <div>
                <h2 id="admin-user-stats-title">Usuarios</h2>
                <p>Resumen de las cuentas registradas.</p>
              </div>
            </header>
            <div class="admin-stats sport-admin-stats sport-admin-users-grid">
              <article class="admin-stat">
                <span class="admin-stat-icon"><svg lucideUsers [size]="20" [strokeWidth]="2"></svg></span>
                <div><span>Usuarios registrados</span><strong>{{ totalUsers() }}</strong><small>Total de cuentas</small></div>
              </article>
              <article class="admin-stat">
                <span class="admin-stat-icon"><svg lucideShieldCheck [size]="20" [strokeWidth]="2"></svg></span>
                <div><span>Administradores</span><strong>{{ totalAdmins() }}</strong><small>Cuentas con permisos administrativos</small></div>
              </article>
              <article class="admin-stat">
                <span class="admin-stat-icon"><svg lucideUserRound [size]="20" [strokeWidth]="2"></svg></span>
                <div><span>Usuarios clientes</span><strong>{{ totalClients() }}</strong><small>Cuentas con rol cliente</small></div>
              </article>
            </div>
          </section>

          <section class="admin-stat-section" aria-labelledby="admin-sport-stats-title">
            <header class="admin-stat-section-heading">
              <div>
                <h2 id="admin-sport-stats-title">Actividad deportiva</h2>
                <p>Servicios, reservas y cupos registrados.</p>
              </div>
            </header>
            <div class="admin-stats sport-admin-stats sport-admin-activity-grid">
              <article class="admin-stat">
                <span class="admin-stat-icon"><svg lucideActivity [size]="20" [strokeWidth]="2"></svg></span>
                <div><span>Servicios deportivos</span><strong>{{ services().length }}</strong><small>Actividades publicadas</small></div>
              </article>
              <article class="admin-stat">
                <span class="admin-stat-icon"><svg lucideCalendarDays [size]="20" [strokeWidth]="2"></svg></span>
                <div><span>Reservas activas</span><strong>{{ totalReservations() }}</strong><small>En todos los servicios</small></div>
              </article>
              <article class="admin-stat">
                <span class="admin-stat-icon"><svg lucideTicketCheck [size]="20" [strokeWidth]="2"></svg></span>
                <div><span>Cupos disponibles</span><strong>{{ availableSeats() }}</strong><small>De {{ totalCapacity() }} en total</small></div>
              </article>
              <article class="admin-stat sport-report-highlight">
                <span class="admin-stat-icon"><svg lucideChartNoAxesCombined [size]="20" [strokeWidth]="2"></svg></span>
                <div><span>Ocupación global</span><strong>{{ globalOccupancy() }}%</strong><small>Basada en reservas actuales</small></div>
              </article>
            </div>
          </section>
        </section>

        <section class="sport-admin-shortcut-grid" aria-label="Accesos administrativos">
          <article class="admin-card sport-admin-shortcut">
            <div class="admin-shortcut-heading">
              <span class="admin-shortcut-icon"><svg lucideActivity [size]="20" [strokeWidth]="2"></svg></span>
              <h2>Módulos deportivos</h2>
            </div>
            <p>Administra el catálogo y revisa la ocupación de los servicios.</p>
            <div class="admin-actions">
              <a class="admin-action" routerLink="/admin/services">Gestionar servicios</a>
              <a class="admin-action sport-secondary-action" routerLink="/admin/reports">Ver reportes</a>
            </div>
          </article>

          <article class="admin-card sport-admin-shortcut">
            <div class="admin-shortcut-heading">
              <span class="admin-shortcut-icon"><svg lucideUsers [size]="20" [strokeWidth]="2"></svg></span>
              <h2>Gestión de usuarios</h2>
            </div>
            <p>Consulta las cuentas registradas, revisa sus roles y elimina usuarios cuando sea necesario.</p>
            <div class="admin-actions">
              <a class="admin-action" routerLink="/admin/users">Administrar usuarios</a>
            </div>
          </article>
        </section>

      }
    }
  `
})
export class AdminDashboardComponent {
  private readonly api = inject(FitbookService);
  private readonly servicioApi = inject(ServicioService);

  readonly users = signal<UserProfile[]>([]);
  readonly services = signal<Servicio[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  readonly totalUsers = computed(() =>
    this.users().length
  );

  readonly totalAdmins = computed(() =>
    this.users().filter(user =>
      user.roles.includes('ROLE_ADMIN')
    ).length
  );

  readonly totalClients = computed(() =>
    this.users().filter(user =>
      user.roles.includes('ROLE_CLIENTE')
    ).length
  );
  readonly totalReservations = computed(() =>
    this.services().reduce((total, servicio) => total + servicio.reservados, 0)
  );
  readonly totalCapacity = computed(() =>
    this.services().reduce((total, servicio) => total + servicio.capacidad, 0)
  );
  readonly availableSeats = computed(() =>
    this.services().reduce((total, servicio) => total + servicio.cuposDisponibles, 0)
  );
  readonly globalOccupancy = computed(() => this.totalCapacity()
    ? Math.round(this.totalReservations() * 100 / this.totalCapacity()) : 0
  );

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');

    forkJoin({ users: this.api.users(), services: this.servicioApi.listar() }).subscribe({
      next: result => {
        this.users.set(result.users);
        this.services.set(result.services);
        this.loading.set(false);
      },
      error: e => {
        this.error.set(errorMessage(e));
        this.loading.set(false);
      }
    });
  }
}
