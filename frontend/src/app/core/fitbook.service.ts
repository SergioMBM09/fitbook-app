import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from './api';
import { Dashboard, Difficulty, Exercise, ExercisePayload, Routine, RoutinePayload, UserProfile } from './models';

@Injectable({ providedIn: 'root' })
export class FitbookService {
  private readonly http = inject(HttpClient);

  dashboard(): Observable<Dashboard> { return this.http.get<Dashboard>(`${API_URL}/dashboard`); }

  // GET lista de ejercicios con filtros opcionales
  exercises(search = '', difficulty = ''): Observable<Exercise[]> {
    let params = new HttpParams();
    if (search.trim()) params = params.set('search', search.trim());
    if (difficulty) params = params.set('difficulty', difficulty);
    return this.http.get<Exercise[]>(`${API_URL}/exercises`, { params });
  }
  // POST crea un nuevo ejercicio
  createExercise(payload: ExercisePayload): Observable<Exercise> {
    return this.http.post<Exercise>(`${API_URL}/exercises`, payload);
  }
  updateExercise(id: number, payload: ExercisePayload): Observable<Exercise> {
    return this.http.put<Exercise>(`${API_URL}/exercises/${id}`, payload);
  }
  deleteExercise(id: number): Observable<void> { return this.http.delete<void>(`${API_URL}/exercises/${id}`); }

  routines(search = '', active = ''): Observable<Routine[]> {
    let params = new HttpParams();
    if (search.trim()) params = params.set('search', search.trim());
    if (active) params = params.set('active', active);
    return this.http.get<Routine[]>(`${API_URL}/routines`, { params });
  }
  createRoutine(payload: RoutinePayload): Observable<Routine> {
    return this.http.post<Routine>(`${API_URL}/routines`, payload);
  }
  updateRoutine(id: number, payload: RoutinePayload): Observable<Routine> {
    return this.http.put<Routine>(`${API_URL}/routines/${id}`, payload);
  }
  deleteRoutine(id: number): Observable<void> { return this.http.delete<void>(`${API_URL}/routines/${id}`); }

  updateProfile(payload: Pick<UserProfile, 'name' | 'email'>): Observable<UserProfile> {
    return this.http.put<UserProfile>(`${API_URL}/users/me`, payload);
  }
  deleteMyAccount(): Observable<void> { return this.http.delete<void>(`${API_URL}/users/me`); }

  users(): Observable<UserProfile[]> { return this.http.get<UserProfile[]>(`${API_URL}/users`); }
  deleteUser(id: number): Observable<void> { return this.http.delete<void>(`${API_URL}/users/${id}`); }
}
