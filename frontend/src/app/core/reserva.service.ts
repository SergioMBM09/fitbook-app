import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from './api';

export interface Reserva {
  id: number;
  servicioId: number;
  servicioNombre: string;
  precio: number;
  creadaEn: string;
  usuarioId: number;
  usuarioEmail: string;
}

@Injectable({ providedIn: 'root' })
export class ReservaService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${API_URL}/reservas`;

  listar(): Observable<Reserva[]> {
    return this.http.get<Reserva[]>(this.endpoint);
  }

  crear(servicioId: number): Observable<Reserva> {
    return this.http.post<Reserva>(this.endpoint, { servicioId });
  }

  cancelar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.endpoint}/${id}`);
  }
}
