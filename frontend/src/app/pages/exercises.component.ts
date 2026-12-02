import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { finalize } from 'rxjs';
import { FitbookService } from '../core/fitbook.service';
import { Difficulty, Exercise, ExercisePayload } from '../core/models';
import { errorMessage } from '../core/api';
import { LucidePlus, LucideSearch, LucideDumbbell, LucidePencil, LucideTrash, LucideX } from '@lucide/angular';

@Component({
  selector: 'app-exercises', imports: [ReactiveFormsModule, DatePipe, LucidePlus, LucideSearch, LucideDumbbell, LucidePencil, LucideTrash, LucideX],
  template: `
    <header class="page-header"><div><span class="eyebrow">Biblioteca personal</span><h1>Ejercicios</h1><p>Registra y organiza los movimientos que usas en tus rutinas.</p></div><button class="button button-primary" type="button" (click)="openCreate()"><svg lucidePlus [size]="18" [strokeWidth]="2"></svg>Nuevo ejercicio</button></header>
    @if (message()) { <div class="alert alert-success">{{ message() }}</div> }
    @if (error()) { <div class="alert alert-error">{{ error() }}</div> }
    <form class="toolbar" [formGroup]="filters" (ngSubmit)="load()"><div class="search-field"><svg lucideSearch [size]="18" [strokeWidth]="2"></svg><input formControlName="search" placeholder="Buscar por nombre o grupo muscular"></div><select formControlName="difficulty" (change)="load()"><option value="">Todos los niveles</option><option value="PRINCIPIANTE">Principiante</option><option value="INTERMEDIO">Intermedio</option><option value="AVANZADO">Avanzado</option></select><button class="button button-secondary" type="submit">Buscar</button></form>
    @if (loading()) { <div class="loading-state"><span class="spinner"></span> Cargando ejercicios…</div> }
    @else if (!items().length) { <section class="empty-state"><span class="empty-lucide"><svg lucideDumbbell [size]="32" [strokeWidth]="2"></svg></span><h2>Tu biblioteca está vacía</h2><p>Registra tu primer ejercicio para poder añadirlo a una rutina.</p><button class="button button-primary" (click)="openCreate()">Crear ejercicio</button></section> }
    @else { <section class="card-grid">@for (exercise of items(); track exercise.id) { <article class="item-card" (click)="selected.set(exercise)"><div class="item-top"><span class="pill">{{ labelDifficulty(exercise.difficulty) }}</span><div class="card-actions"><button class="icon-button" type="button" aria-label="Editar ejercicio" title="Editar" (click)="$event.stopPropagation(); openEdit(exercise)"><svg lucidePencil [size]="18" [strokeWidth]="2"></svg></button><button class="icon-button danger" type="button" aria-label="Eliminar ejercicio" title="Eliminar" (click)="$event.stopPropagation(); remove(exercise)"><svg lucideTrash [size]="18" [strokeWidth]="2"></svg></button></div></div><div class="item-icon"><svg lucideDumbbell [size]="24" [strokeWidth]="2"></svg></div><h2>{{ exercise.name }}</h2><p>{{ exercise.description || 'Sin descripción' }}</p><footer><span>{{ exercise.muscleGroup }}</span><span>{{ exercise.durationMinutes }} min</span></footer></article> }</section> }
    @if (selected(); as exercise) { <div class="drawer-backdrop" (click)="selected.set(null)"></div><aside class="drawer"><button class="drawer-close" type="button" aria-label="Cerrar detalle" (click)="selected.set(null)"><svg lucideX [size]="18" [strokeWidth]="2"></svg></button><span class="eyebrow">Detalle del ejercicio</span><div class="detail-icon"><svg lucideDumbbell [size]="28" [strokeWidth]="2"></svg></div><h2>{{ exercise.name }}</h2><p>{{ exercise.description || 'Sin descripción.' }}</p><dl><div><dt>Grupo muscular</dt><dd>{{ exercise.muscleGroup }}</dd></div><div><dt>Nivel</dt><dd>{{ labelDifficulty(exercise.difficulty) }}</dd></div><div><dt>Duración</dt><dd>{{ exercise.durationMinutes }} minutos</dd></div><div><dt>Actualizado</dt><dd>{{ exercise.updatedAt | date:'medium' }}</dd></div></dl><button class="button button-primary button-full" (click)="openEdit(exercise); selected.set(null)">Editar ejercicio</button></aside> }
    @if (editing()) { <div class="modal-backdrop" (click)="closeForm()"></div><section class="modal" role="dialog" aria-modal="true"><div class="modal-head"><div><span class="eyebrow">{{ editing()?.id ? 'Actualizar' : 'Nuevo registro' }}</span><h2>{{ editing()?.id ? 'Editar ejercicio' : 'Crear ejercicio' }}</h2></div><button class="icon-button" type="button" aria-label="Cerrar formulario" (click)="closeForm()"><svg lucideX [size]="18" [strokeWidth]="2"></svg></button></div><form [formGroup]="form" (ngSubmit)="save()"><div class="field"><label>Nombre <span class="required-mark" aria-label="obligatorio">*</span></label><input formControlName="name" placeholder="Ej. Sentadilla" [attr.aria-invalid]="exerciseInvalid('name')">@if (exerciseInvalid('name')) { <small>{{ exerciseError('name') }}</small> }</div><div class="field"><label>Descripción</label><textarea formControlName="description" rows="3" maxlength="500" placeholder="Indicaciones para realizarlo" [attr.aria-invalid]="exerciseInvalid('description')"></textarea>@if (exerciseInvalid('description')) { <small>La descripción no puede superar 500 caracteres.</small> }</div><div class="form-row"><div class="field"><label>Grupo muscular <span class="required-mark" aria-label="obligatorio">*</span></label><input formControlName="muscleGroup" placeholder="Ej. Piernas" [attr.aria-invalid]="exerciseInvalid('muscleGroup')">@if (exerciseInvalid('muscleGroup')) { <small>{{ exerciseError('muscleGroup') }}</small> }</div><div class="field"><label>Nivel <span class="required-mark" aria-label="obligatorio">*</span></label><select formControlName="difficulty" [attr.aria-invalid]="exerciseInvalid('difficulty')"><option value="PRINCIPIANTE">Principiante</option><option value="INTERMEDIO">Intermedio</option><option value="AVANZADO">Avanzado</option></select>@if (exerciseInvalid('difficulty')) { <small>Selecciona Principiante, Intermedio o Avanzado.</small> }</div></div><div class="field"><label>Duración estimada (min) <span class="required-mark" aria-label="obligatorio">*</span></label><input type="number" min="1" max="600" formControlName="durationMinutes" [attr.aria-invalid]="exerciseInvalid('durationMinutes')">@if (exerciseInvalid('durationMinutes')) { <small>Ingresa una duración entre 1 y 600 minutos.</small> }</div><div class="modal-actions"><button class="button button-secondary" type="button" (click)="closeForm()">Cancelar</button><button class="button button-primary" [disabled]="saving()">{{ saving() ? 'Guardando…' : 'Guardar ejercicio' }}</button></div></form></section> }
  `
})
export class ExercisesComponent {
  private readonly api = inject(FitbookService); private readonly fb = inject(FormBuilder);
  readonly items = signal<Exercise[]>([]); readonly loading = signal(true); readonly saving = signal(false);
  readonly error = signal(''); readonly message = signal(''); readonly editing = signal<Exercise | { id: 0 } | null>(null); readonly selected = signal<Exercise | null>(null);
  readonly filters = this.fb.nonNullable.group({ search: '', difficulty: '' });
  readonly form = this.fb.nonNullable.group({ name: ['', [Validators.required, Validators.maxLength(120)]], description: ['', Validators.maxLength(500)], muscleGroup: ['', [Validators.required, Validators.maxLength(80)]], difficulty: ['PRINCIPIANTE' as Difficulty, Validators.required], durationMinutes: [15, [Validators.required, Validators.min(1), Validators.max(600)]] });
  constructor() { this.load(); }
  load(): void { const { search, difficulty } = this.filters.getRawValue(); this.loading.set(true); this.error.set(''); this.api.exercises(search, difficulty).subscribe({ next: data => { this.items.set(data); this.loading.set(false); }, error: e => { this.error.set(errorMessage(e)); this.loading.set(false); } }); }
  openCreate(): void { this.form.reset({ name: '', description: '', muscleGroup: '', difficulty: 'PRINCIPIANTE', durationMinutes: 15 }); this.editing.set({ id: 0 }); }
  openEdit(item: Exercise): void { this.form.reset({ name: item.name, description: item.description || '', muscleGroup: item.muscleGroup, difficulty: item.difficulty, durationMinutes: item.durationMinutes }); this.editing.set(item); }
  closeForm(): void { if (!this.saving()) this.editing.set(null); }
  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const raw = this.form.getRawValue(); const payload: ExercisePayload = { ...raw, description: raw.description.trim() || null };
    const current = this.editing(); if (!current) return; this.saving.set(true); this.error.set('');
    const request = current.id ? this.api.updateExercise(current.id, payload) : this.api.createExercise(payload); // decide si el ejercicio es nuevo o se está actualizando
    request.pipe(finalize(() => this.saving.set(false))).subscribe({ next: () => { this.editing.set(null); this.message.set(current.id ? 'Ejercicio actualizado.' : 'Ejercicio creado.'); this.load(); }, error: e => this.error.set(errorMessage(e)) });
  }
  remove(item: Exercise): void { if (!confirm(`¿Eliminar “${item.name}”? Se quitará también de las rutinas que lo usan.`)) return; this.api.deleteExercise(item.id).subscribe({ next: () => { this.message.set('Ejercicio eliminado.'); this.load(); }, error: e => this.error.set(errorMessage(e)) }); }
  labelDifficulty(value: Difficulty): string { return ({ PRINCIPIANTE: 'Principiante', INTERMEDIO: 'Intermedio', AVANZADO: 'Avanzado' })[value]; }
  exerciseInvalid(name: 'name' | 'description' | 'muscleGroup' | 'difficulty' | 'durationMinutes'): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || control.dirty);
  }
  exerciseError(name: 'name' | 'muscleGroup'): string {
    const control = this.form.controls[name];
    if (control.errors?.['required']) return name === 'name' ? 'El nombre es obligatorio.' : 'El grupo muscular es obligatorio.';
    if (control.errors?.['maxlength']) return name === 'name' ? 'El nombre no puede superar 120 caracteres.' : 'El grupo muscular no puede superar 80 caracteres.';
    return '';
  }
}
