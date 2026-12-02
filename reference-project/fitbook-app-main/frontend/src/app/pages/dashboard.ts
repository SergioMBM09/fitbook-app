import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { ReservaService } from '../core/reserva.service';
import { ServicioService } from '../core/servicio.service';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  template: `
    <h2>Hola, {{ auth.session()?.email }}</h2>
    <div class="grid">
      <a class="card stat" routerLink="/servicios">
        <strong>{{ servicios() }}</strong><span>Servicios disponibles</span>
      </a>
      <a class="card stat" routerLink="/mis-reservas">
        <strong>{{ reservas() }}</strong><span>Mis reservas</span>
      </a>
    </div>
  `,
})
export class Dashboard implements OnInit {
  protected readonly auth = inject(AuthService);
  private readonly servicioApi = inject(ServicioService);
  private readonly reservaApi = inject(ReservaService);
  protected readonly servicios = signal(0);
  protected readonly reservas = signal(0);

  ngOnInit(): void {
    this.servicioApi.listar().subscribe(list => this.servicios.set(list.length));
    this.reservaApi.misReservas().subscribe(list => this.reservas.set(list.length));
  }
}
