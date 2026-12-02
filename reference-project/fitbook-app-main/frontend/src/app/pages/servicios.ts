import { DecimalPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../core/auth.service';
import { ReservaService } from '../core/reserva.service';
import { Servicio, ServicioService } from '../core/servicio.service';
import { ToastService } from '../core/toast.service';

@Component({
  selector: 'app-servicios',
  imports: [ReactiveFormsModule, DecimalPipe],
  template: `
    <h2>Servicios deportivos</h2>

    @if (auth.isAdmin()) {
      <form class="card" [formGroup]="form" (ngSubmit)="guardar()">
        <h3>{{ editing() ? 'Editar servicio' : 'Nuevo servicio' }}</h3>
        <div class="form-grid">
          <label>Nombre
            <input formControlName="nombre" />
            @if (f.nombre.touched && f.nombre.invalid) { <small class="error">El nombre es obligatorio</small> }
          </label>
          <label>Descripción
            <input formControlName="descripcion" />
          </label>
          <label>Instructor
            <input formControlName="instructor" />
          </label>
          <label>Horario
            <input formControlName="horario" placeholder="Ej: Lun y Mié 7:00 pm" />
          </label>
          <label>Capacidad
            <input type="number" formControlName="capacidad" />
            @if (f.capacidad.touched && f.capacidad.invalid) { <small class="error">Mínimo 1</small> }
          </label>
          <label>Precio (S/)
            <input type="number" step="0.01" formControlName="precio" />
            @if (f.precio.touched && f.precio.invalid) { <small class="error">Precio inválido</small> }
          </label>
        </div>
        <div class="actions">
          <button class="primary" [disabled]="form.invalid">Guardar</button>
          @if (editing()) { <button type="button" class="ghost" (click)="cancelar()">Cancelar</button> }
        </div>
      </form>
    }

    <div class="grid">
      @for (s of servicios(); track s.id) {
        <article class="card">
          <h3>{{ s.nombre }}</h3>
          <p>{{ s.descripcion }}</p>
          @if (s.instructor || s.horario) {
            <p class="muted">{{ s.instructor }}@if (s.instructor && s.horario) { · }{{ s.horario }}</p>
          }
          <p class="muted">S/ {{ s.precio | number: '1.2-2' }} · Cupos: {{ s.capacidad - s.reservados }} / {{ s.capacidad }}</p>
          <div class="actions">
            <button class="primary" [disabled]="s.reservados >= s.capacidad" (click)="reservar(s)">
              {{ s.reservados >= s.capacidad ? 'Sin cupos' : 'Reservar' }}
            </button>
            @if (auth.isAdmin()) {
              <button class="ghost" (click)="editar(s)">Editar</button>
              <button class="danger" (click)="eliminar(s)">Eliminar</button>
            }
          </div>
        </article>
      } @empty {
        <p class="muted">Aún no hay servicios disponibles.</p>
      }
    </div>
  `,
})
export class Servicios implements OnInit {
  protected readonly auth = inject(AuthService);
  private readonly api = inject(ServicioService);
  private readonly reservas = inject(ReservaService);
  private readonly toast = inject(ToastService);
  protected readonly servicios = signal<Servicio[]>([]);
  protected readonly editing = signal<Servicio | null>(null);
  protected readonly form = inject(FormBuilder).nonNullable.group({
    nombre: ['', Validators.required],
    descripcion: [''],
    instructor: [''],
    horario: [''],
    capacidad: [1, [Validators.required, Validators.min(1)]],
    precio: [0, [Validators.required, Validators.min(0)]],
  });
  protected get f() { return this.form.controls; }

  ngOnInit(): void { this.cargar(); }

  private cargar(): void {
    this.api.listar().subscribe(list => this.servicios.set(list));
  }

  protected guardar(): void {
    const id = this.editing()?.id;
    this.api.guardar(this.form.getRawValue(), id).subscribe(() => {
      this.toast.ok(id ? 'Servicio actualizado' : 'Servicio creado');
      this.cancelar();
      this.cargar();
    });
  }

  protected editar(s: Servicio): void {
    this.editing.set(s);
    this.form.patchValue({
      nombre: s.nombre, descripcion: s.descripcion ?? '', instructor: s.instructor ?? '', horario: s.horario ?? '', capacidad: s.capacidad, precio: s.precio });
  }

  protected cancelar(): void {
    this.editing.set(null);
    this.form.reset({ nombre: '', descripcion: '', instructor: '', horario: '', capacidad: 1, precio: 0 });
  }

  protected eliminar(s: Servicio): void {
    if (!confirm(`¿Eliminar "${s.nombre}" y todas sus reservas?`)) return;
    this.api.eliminar(s.id).subscribe(() => {
      this.toast.ok('Servicio eliminado');
      this.cargar();
    });
  }

  protected reservar(s: Servicio): void {
    this.reservas.crearReserva(s.id).subscribe(() => {
      this.toast.ok('Reserva confirmada');
      this.cargar();
    });
  }
}
