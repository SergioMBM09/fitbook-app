import { Component, OnInit, inject, signal } from '@angular/core';
import { AuthService } from '../core/auth.service';
import { ToastService } from '../core/toast.service';
import { Usuario, UsuarioService } from '../core/usuario.service';

@Component({
  selector: 'app-usuarios',
  template: `
    <h2>Usuarios</h2>
    <div class="card table-wrap">
      <table>
        <thead><tr><th>Nombre</th><th>Email</th><th>Roles</th><th></th></tr></thead>
        <tbody>
          @for (u of usuarios(); track u.id) {
            <tr>
              <td>{{ u.name }}</td>
              <td>{{ u.email }}</td>
              <td>{{ u.roles.join(', ') }}</td>
              <td>
                @if (u.email !== auth.session()?.email) {
                  <button class="danger" (click)="eliminar(u)">Eliminar</button>
                }
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class Usuarios implements OnInit {
  protected readonly auth = inject(AuthService);
  private readonly api = inject(UsuarioService);
  private readonly toast = inject(ToastService);
  protected readonly usuarios = signal<Usuario[]>([]);

  ngOnInit(): void { this.cargar(); }

  private cargar(): void {
    this.api.listar().subscribe(list => this.usuarios.set(list));
  }

  protected eliminar(u: Usuario): void {
    if (!confirm(`¿Eliminar a ${u.email} y sus reservas?`)) return;
    this.api.eliminar(u.id).subscribe(() => {
      this.toast.ok('Usuario eliminado');
      this.cargar();
    });
  }
}
