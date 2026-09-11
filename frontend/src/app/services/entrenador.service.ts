import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Entrenador } from '../models/entrenador';

// @ts-ignore
@Injectable({
  providedIn: 'root'
})
export class EntrenadorService {

  private apiUrl = 'http://localhost:8080/api/entrenadores';

  constructor(private http: HttpClient) {}

  listar(): Observable<Entrenador[]> {
    return this.http.get<Entrenador[]>(this.apiUrl);
  }

  buscarPorId(id: number): Observable<Entrenador> {
    return this.http.get<Entrenador>(`${this.apiUrl}/${id}`);
  }

  crear(entrenador: Entrenador): Observable<Entrenador> {
    return this.http.post<Entrenador>(this.apiUrl, entrenador);
  }

  actualizar(id: number, entrenador: Entrenador): Observable<Entrenador> {
    return this.http.put<Entrenador>(`${this.apiUrl}/${id}`, entrenador);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
