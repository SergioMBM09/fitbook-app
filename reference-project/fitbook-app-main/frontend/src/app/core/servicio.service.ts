import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface ServicioBody {
  nombre: string; descripcion: string; instructor: string; horario: string; capacidad: number; precio: number;
}
export interface Servicio extends ServicioBody { id: number; reservados: number; }

@Injectable({ providedIn: 'root' })
export class ServicioService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/servicios`;

  listar() { return this.http.get<Servicio[]>(this.url); }

  guardar(body: ServicioBody, id?: number) {
    return id
      ? this.http.put<Servicio>(`${this.url}/${id}`, body)
      : this.http.post<Servicio>(this.url, body);
  }

  eliminar(id: number) { return this.http.delete<void>(`${this.url}/${id}`); }
}
