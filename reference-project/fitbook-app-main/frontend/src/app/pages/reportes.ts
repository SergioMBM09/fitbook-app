import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Servicio, ServicioService } from '../core/servicio.service';

@Component({
  selector: 'app-reportes',
  template: `
    <h2>Reporte de ocupación</h2>
    <div class="grid">
      <div class="card stat"><strong>{{ servicios().length }}</strong><span>Servicios</span></div>
      <div class="card stat"><strong>{{ totalReservas() }}</strong><span>Reservas totales</span></div>
      <div class="card stat"><strong>{{ ocupacionGlobal() }}%</strong><span>Ocupación global</span></div>
    </div>
    <div class="card">
      <h3>Ocupación por servicio</h3>
      @for (s of servicios(); track s.id) {
        <div class="occupancy">
          <div class="occupancy-head">
            <span>{{ s.nombre }}</span>
            <span class="muted">{{ s.reservados }} / {{ s.capacidad }} ({{ porcentaje(s) }}%)</span>
          </div>
          <div class="bar"><div class="bar-fill" [style.width.%]="porcentaje(s)"></div></div>
        </div>
      } @empty {
        <p class="muted">Aún no hay servicios registrados.</p>
      }
    </div>
  `,
})
export class Reportes implements OnInit {
  private readonly api = inject(ServicioService);
  protected readonly servicios = signal<Servicio[]>([]);
  protected readonly totalReservas = computed(() => this.servicios().reduce((n, s) => n + s.reservados, 0));
  protected readonly ocupacionGlobal = computed(() => {
    const capacidad = this.servicios().reduce((n, s) => n + s.capacidad, 0);
    return capacidad ? Math.round((this.totalReservas() * 100) / capacidad) : 0;
  });

  ngOnInit(): void {
    this.api.listar().subscribe(list => this.servicios.set(list));
  }

  protected porcentaje(s: Servicio): number {
    return Math.round((s.reservados * 100) / s.capacidad);
  }
}
