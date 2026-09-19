import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Clase } from '../models/clase';

// @ts-ignore
@Injectable({
  providedIn: 'root'
})
export class ClaseService {

  private apiUrl = 'http://localhost:8080/api/clases';

  constructor(private http: HttpClient) {}

  listar(): Observable<Clase[]> {
    return this.http.get<Clase[]>(this.apiUrl);
  }

  buscarPorId(id: number): Observable<Clase> {
    return this.http.get<Clase>(`${this.apiUrl}/${id}`);
  }

  crear(clase: Clase): Observable<Clase> {
    return this.http.post<Clase>(this.apiUrl, clase);
  }

  actualizar(id: number, clase: Clase): Observable<Clase> {
    return this.http.put<Clase>(`${this.apiUrl}/${id}`, clase);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
