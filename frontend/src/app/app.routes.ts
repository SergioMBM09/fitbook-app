import { Routes } from '@angular/router';
import { adminGuard, authGuard, guestGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/landing.component').then(m => m.LandingComponent) },
  { path: 'login', canActivate: [guestGuard], loadComponent: () => import('./pages/login.component').then(m => m.LoginComponent) },
  { path: 'register', canActivate: [guestGuard], loadComponent: () => import('./pages/register.component').then(m => m.RegisterComponent) },
  {
    path: 'app', canActivate: [authGuard],
    loadComponent: () => import('./layout/app-layout.component').then(m => m.AppLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', title: 'Resumen | FitBook', loadComponent: () => import('./pages/dashboard.component').then(m => m.DashboardComponent) },
      { path: 'routines', title: 'Rutinas | FitBook', loadComponent: () => import('./pages/routines.component').then(m => m.RoutinesComponent) },
      { path: 'exercises', title: 'Ejercicios | FitBook', loadComponent: () => import('./pages/exercises.component').then(m => m.ExercisesComponent) },
      { path: 'profile', title: 'Mi perfil | FitBook', loadComponent: () => import('./pages/profile.component').then(m => m.ProfileComponent) },
      { path: 'admin/users', title: 'Usuarios | FitBook', canActivate: [adminGuard], loadComponent: () => import('./pages/admin-users.component').then(m => m.AdminUsersComponent) }
    ]
  },
  { path: '**', loadComponent: () => import('./pages/not-found.component').then(m => m.NotFoundComponent) }
];
