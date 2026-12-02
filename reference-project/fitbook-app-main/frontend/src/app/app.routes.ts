import { Routes } from '@angular/router';
import { adminGuard, authGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./pages/login').then(m => m.Login) },
  { path: 'registro', loadComponent: () => import('./pages/registro').then(m => m.Registro) },
  { path: 'dashboard', canActivate: [authGuard], loadComponent: () => import('./pages/dashboard').then(m => m.Dashboard) },
  { path: 'servicios', canActivate: [authGuard], loadComponent: () => import('./pages/servicios').then(m => m.Servicios) },
  { path: 'mis-reservas', canActivate: [authGuard], loadComponent: () => import('./pages/mis-reservas').then(m => m.MisReservas) },
  { path: 'usuarios', canActivate: [authGuard, adminGuard], loadComponent: () => import('./pages/usuarios').then(m => m.Usuarios) },
  { path: 'reportes', canActivate: [authGuard, adminGuard], loadComponent: () => import('./pages/reportes').then(m => m.Reportes) },
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: '**', redirectTo: 'dashboard' },
];
