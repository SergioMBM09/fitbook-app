import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from './api';

export interface Servicio {
  id: number;
  nombre: string;
  descripcion: string | null;
  instructor: string | null;
  horario: string | null;
  capacidad: number;
  precio: number;
  reservados: number;
  cuposDisponibles: number;
}

export type ServicioPayload = Pick<
  Servicio,
  'nombre' | 'descripcion' | 'instructor' | 'horario' | 'capacidad' | 'precio'
>;

@Injectable({ providedIn: 'root' })
export class ServicioService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${API_URL}/servicios`;

  listar(): Observable<Servicio[]> {
    return this.http.get<Servicio[]>(this.endpoint);
  }

  crear(payload: ServicioPayload): Observable<Servicio> {
    return this.http.post<Servicio>(this.endpoint, payload);
  }

  actualizar(id: number, payload: ServicioPayload): Observable<Servicio> {
    return this.http.put<Servicio>(`${this.endpoint}/${id}`, payload);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.endpoint}/${id}`);
  }
}
