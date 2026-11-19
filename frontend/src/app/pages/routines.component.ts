import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { finalize } from 'rxjs';
import { FitbookService } from '../core/fitbook.service';
import { Exercise, Routine, RoutinePayload } from '../core/models';
import { errorMessage } from '../core/api';

@Component({
  selector: 'app-routines', imports: [ReactiveFormsModule, DatePipe],
  template: `
    <header class="page-header"><div><span class="eyebrow">Planificación</span><h1>Rutinas</h1><p>Agrupa tus ejercicios de acuerdo con cada objetivo.</p></div><button class="button button-primary" type="button" (click)="openCreate()">＋ Nueva rutina</button></header>
    @if (message()) { <div class="alert alert-success">{{ message() }}</div> } @if (error()) { <div class="alert alert-error">{{ error() }}</div> }
    <form class="toolbar" [formGroup]="filters" (ngSubmit)="load()"><div class="search-field"><span>⌕</span><input formControlName="search" placeholder="Buscar por nombre u objetivo"></div><select formControlName="active" (change)="load()"><option value="">Todos los estados</option><option value="true">Activas</option><option value="false">Pausadas</option></select><button class="button button-secondary">Buscar</button></form>
    @if (loading()) { <div class="loading-state"><span class="spinner"></span> Cargando rutinas…</div> }
    @else if (!items().length) { <section class="empty-state"><span>▤</span><h2>Aún no tienes rutinas</h2><p>Crea una rutina y selecciona ejercicios de tu biblioteca.</p><button class="button button-primary" (click)="openCreate()">Crear rutina</button></section> }
    @else { <section class="routine-list">@for (routine of items(); track routine.id) { <article class="routine-card" (click)="selected.set(routine)"><div class="routine-status" [class.paused]="!routine.active"></div><div class="routine-main"><div><span class="pill" [class.pill-muted]="!routine.active">{{ routine.active ? 'Activa' : 'Pausada' }}</span><h2>{{ routine.name }}</h2><p>{{ routine.description || 'Sin descripción' }}</p></div><div class="routine-meta"><span><b>{{ routine.exercises.length }}</b> ejercicios</span><span><b>{{ totalMinutes(routine) }}</b> min estimados</span><span>Objetivo: <b>{{ routine.goal }}</b></span></div></div><div class="card-actions"><button class="icon-button" type="button" aria-label="Editar rutina" (click)="$event.stopPropagation(); openEdit(routine)" title="Editar">✎</button><button class="icon-button danger" type="button" aria-label="Eliminar rutina" (click)="$event.stopPropagation(); remove(routine)" title="Eliminar">×</button></div></article> }</section> }
    @if (selected(); as routine) { <div class="drawer-backdrop" (click)="selected.set(null)"></div><aside class="drawer"><button class="drawer-close" type="button" aria-label="Cerrar detalle" (click)="selected.set(null)">×</button><span class="eyebrow">Detalle de rutina</span><h2>{{ routine.name }}</h2><p>{{ routine.description || 'Sin descripción.' }}</p><dl><div><dt>Objetivo</dt><dd>{{ routine.goal }}</dd></div><div><dt>Estado</dt><dd>{{ routine.active ? 'Activa' : 'Pausada' }}</dd></div><div><dt>Actualizada</dt><dd>{{ routine.updatedAt | date:'medium' }}</dd></div></dl><h3>Ejercicios</h3>@if (routine.exercises.length) { <div class="selected-exercises">@for (exercise of routine.exercises; track exercise.id) { <div><span>◇</span><div><strong>{{ exercise.name }}</strong><small>{{ exercise.muscleGroup }} · {{ exercise.durationMinutes }} min</small></div></div> }</div> } @else { <p class="muted">No hay ejercicios asignados.</p> }<button class="button button-primary button-full" (click)="openEdit(routine); selected.set(null)">Editar rutina</button></aside> }
    @if (editing()) { <div class="modal-backdrop" (click)="closeForm()"></div><section class="modal modal-wide" role="dialog" aria-modal="true"><div class="modal-head"><div><span class="eyebrow">{{ editing()?.id ? 'Actualizar' : 'Nueva planificación' }}</span><h2>{{ editing()?.id ? 'Editar rutina' : 'Crear rutina' }}</h2></div><button class="icon-button" (click)="closeForm()">×</button></div><form [formGroup]="form" (ngSubmit)="save()"><div class="form-row"><div class="field"><label>Nombre <span class="required-mark" aria-label="obligatorio">*</span></label><input formControlName="name" placeholder="Ej. Fuerza de tren inferior" [attr.aria-invalid]="routineInvalid('name')">@if (routineInvalid('name')) { <small>{{ routineError('name') }}</small> }</div><div class="field"><label>Objetivo <span class="required-mark" aria-label="obligatorio">*</span></label><input formControlName="goal" placeholder="Ej. Ganar fuerza" [attr.aria-invalid]="routineInvalid('goal')">@if (routineInvalid('goal')) { <small>{{ routineError('goal') }}</small> }</div></div><div class="field"><label>Descripción</label><textarea formControlName="description" rows="2" maxlength="500" placeholder="Describe el propósito de esta rutina" [attr.aria-invalid]="routineInvalid('description')"></textarea>@if (routineInvalid('description')) { <small>La descripción no puede superar 500 caracteres.</small> }</div><label class="switch-row"><input type="checkbox" formControlName="active"><span></span><div><strong>Rutina activa</strong><small>Se contará como parte de tu planificación actual</small></div></label><div class="exercise-picker"><div><label>Selecciona ejercicios</label><small>{{ form.controls.exerciseIds.value.length }} seleccionados</small></div>@if (exerciseLoading()) { <div class="loading-state loading-compact"><span class="spinner"></span> Cargando ejercicios…</div> } @else if (exerciseError()) { <div class="alert alert-error">{{ exerciseError() }} <button type="button" (click)="loadExerciseOptions()">Reintentar</button></div> } @else if (!exerciseOptions().length) { <div class="empty-compact"><p>Primero registra ejercicios en tu biblioteca.</p></div> } @else { <div class="check-list">@for (exercise of exerciseOptions(); track exercise.id) { <label><input type="checkbox" [checked]="isSelected(exercise.id)" (change)="toggleExercise(exercise.id)"><span>◇</span><div><strong>{{ exercise.name }}</strong><small>{{ exercise.muscleGroup }} · {{ exercise.durationMinutes }} min</small></div></label> }</div> }</div><div class="modal-actions"><button class="button button-secondary" type="button" (click)="closeForm()">Cancelar</button><button class="button button-primary" [disabled]="saving()">{{ saving() ? 'Guardando…' : 'Guardar rutina' }}</button></div></form></section> }
  `
})
export class RoutinesComponent {
  private readonly api = inject(FitbookService); private readonly fb = inject(FormBuilder);
  readonly items = signal<Routine[]>([]); readonly exerciseOptions = signal<Exercise[]>([]); readonly loading = signal(true); readonly exerciseLoading = signal(true); readonly exerciseError = signal(''); readonly saving = signal(false); readonly error = signal(''); readonly message = signal(''); readonly editing = signal<Routine | { id: 0 } | null>(null); readonly selected = signal<Routine | null>(null);
  readonly filters = this.fb.nonNullable.group({ search: '', active: '' });
  readonly form = this.fb.nonNullable.group({ name: ['', [Validators.required, Validators.maxLength(120)]], description: ['', Validators.maxLength(500)], goal: ['', [Validators.required, Validators.maxLength(120)]], active: true, exerciseIds: [[] as number[]] });
  constructor() { this.load(); this.loadExerciseOptions(); }
  loadExerciseOptions(): void {
    this.exerciseLoading.set(true); this.exerciseError.set('');
    this.api.exercises().subscribe({
      next: value => { this.exerciseOptions.set(value); this.exerciseLoading.set(false); },
      error: e => { this.exerciseError.set(errorMessage(e)); this.exerciseLoading.set(false); }
    });
  }
  load(): void { const { search, active } = this.filters.getRawValue(); this.loading.set(true); this.error.set(''); this.api.routines(search, active).subscribe({ next: data => { this.items.set(data); this.loading.set(false); }, error: e => { this.error.set(errorMessage(e)); this.loading.set(false); } }); }
  openCreate(): void { this.form.reset({ name: '', description: '', goal: '', active: true, exerciseIds: [] }); this.editing.set({ id: 0 }); }
  openEdit(item: Routine): void { this.form.reset({ name: item.name, description: item.description || '', goal: item.goal, active: item.active, exerciseIds: item.exercises.map(e => e.id) }); this.editing.set(item); }
  closeForm(): void { if (!this.saving()) this.editing.set(null); }
  isSelected(id: number): boolean { return this.form.controls.exerciseIds.value.includes(id); }
  toggleExercise(id: number): void { const ids = this.form.controls.exerciseIds.value; this.form.controls.exerciseIds.setValue(ids.includes(id) ? ids.filter(value => value !== id) : [...ids, id]); }
  save(): void { if (this.form.invalid) { this.form.markAllAsTouched(); return; } const raw = this.form.getRawValue(); const payload: RoutinePayload = { ...raw, description: raw.description.trim() || null }; const current = this.editing(); if (!current) return; this.saving.set(true); this.error.set(''); const request = current.id ? this.api.updateRoutine(current.id, payload) : this.api.createRoutine(payload); request.pipe(finalize(() => this.saving.set(false))).subscribe({ next: () => { this.editing.set(null); this.message.set(current.id ? 'Rutina actualizada.' : 'Rutina creada.'); this.load(); }, error: e => this.error.set(errorMessage(e)) }); }
  remove(item: Routine): void { if (!confirm(`¿Eliminar la rutina “${item.name}”?`)) return; this.api.deleteRoutine(item.id).subscribe({ next: () => { this.message.set('Rutina eliminada.'); this.load(); }, error: e => this.error.set(errorMessage(e)) }); }
  totalMinutes(item: Routine): number { return item.exercises.reduce((total, exercise) => total + exercise.durationMinutes, 0); }
  routineInvalid(name: 'name' | 'description' | 'goal'): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || control.dirty);
  }
  routineError(name: 'name' | 'goal'): string {
    const control = this.form.controls[name];
    if (control.errors?.['required']) return name === 'name' ? 'El nombre es obligatorio.' : 'El objetivo es obligatorio.';
    if (control.errors?.['maxlength']) return name === 'name' ? 'El nombre no puede superar 120 caracteres.' : 'El objetivo no puede superar 120 caracteres.';
    return '';
  }
}
