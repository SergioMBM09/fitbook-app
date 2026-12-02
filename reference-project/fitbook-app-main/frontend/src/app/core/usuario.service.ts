import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface Usuario { id: number; name: string; email: string; roles: string[]; }

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/users`;

  listar() { return this.http.get<Usuario[]>(this.url); }
  eliminar(id: number) { return this.http.delete<void>(`${this.url}/${id}`); }
}
