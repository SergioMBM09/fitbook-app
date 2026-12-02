import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Reserva, ReservaService } from '../core/reserva.service';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-mis-reservas',
  imports: [DatePipe, DecimalPipe],
  template: `
    <h2>Mis reservas</h2>
    <div class="grid">
      @for (r of reservas(); track r.id) {
        <article class="card">
          <h3>{{ r.servicioNombre }}</h3>
          <p class="muted">S/ {{ r.precio | number: '1.2-2' }} · Reservado el {{ r.creadaEn | date: 'dd/MM/yyyy HH:mm' }}</p>
          <button class="danger" (click)="cancelar(r)">Cancelar reserva</button>
        </article>
      } @empty {
        <p class="muted">Todavía no tienes reservas.</p>
      }
    </div>
  `,
})
export class MisReservas implements OnInit {
  private readonly api = inject(ReservaService);
  private readonly toast = inject(ToastService);
  protected readonly reservas = signal<Reserva[]>([]);

  ngOnInit(): void { this.cargar(); }

  private cargar(): void {
    this.api.misReservas().subscribe(list => this.reservas.set(list));
  }

  protected cancelar(r: Reserva): void {
    if (!confirm(`¿Cancelar la reserva de "${r.servicioNombre}"?`)) return;
    this.api.cancelar(r.id).subscribe(() => {
      this.toast.ok('Reserva cancelada');
      this.cargar();
    });
  }
}
