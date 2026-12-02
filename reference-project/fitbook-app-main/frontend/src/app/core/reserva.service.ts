import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface Reserva { id: number; servicioId: number; servicioNombre: string; precio: number; creadaEn: string; }

@Injectable({ providedIn: 'root' })
export class ReservaService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/reservas`;

  misReservas() { return this.http.get<Reserva[]>(this.url); }
  crearReserva(servicioId: number) { return this.http.post<Reserva>(this.url, { servicioId }); }
  cancelar(id: number) { return this.http.delete<void>(`${this.url}/${id}`); }
}
