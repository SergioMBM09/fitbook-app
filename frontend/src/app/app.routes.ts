
import { Routes } from '@angular/router';

import {
  adminGuard,
  authGuard,
  guestGuard
} from './core/auth.guard';

export const routes: Routes = [

  {
    path: '',
    loadComponent: () =>
      import('./pages/landing.component')
        .then(m => m.LandingComponent)
  },

  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/login.component')
        .then(m => m.LoginComponent)
  },


  {
    path: 'register',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/register.component')
        .then(m => m.RegisterComponent)
  },

  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./layout/app-layout.component')
        .then(m => m.AppLayoutComponent),

    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard'
      },
      {
        path: 'dashboard',
        title: 'Resumen | FitBook',
        loadComponent: () =>
          import('./pages/dashboard.component')
            .then(m => m.DashboardComponent)
      },
      {
        path: 'routines',
        title: 'Rutinas | FitBook',
        loadComponent: () =>
          import('./pages/routines.component')
            .then(m => m.RoutinesComponent)
      },
      {
        path: 'exercises',
        title: 'Ejercicios | FitBook',
        loadComponent: () =>
          import('./pages/exercises.component')
            .then(m => m.ExercisesComponent)
      },
      {
        path: 'profile',
        title: 'Mi perfil | FitBook',
        loadComponent: () =>
          import('./pages/profile.component')
            .then(m => m.ProfileComponent)
      },
      {
        path: 'services',
        title: 'Servicios deportivos | FitBook',
        loadComponent: () =>
          import('./pages/servicios.component')
            .then(m => m.ServiciosComponent)
      },
      {
        path: 'reservations',
        title: 'Mis reservas | FitBook',
        loadComponent: () =>
          import('./pages/reservas.component')
            .then(m => m.ReservasComponent)
      }
    ]
  },

  {
    path: 'admin',
    canActivate: [authGuard, adminGuard],
    loadComponent: () =>
      import('./layout/admin-layout.component')
        .then(m => m.AdminLayoutComponent),

    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard'
      },
      {
        path: 'dashboard',
        title: 'Panel administrativo | FitBook',
        loadComponent: () =>
          import('./pages/admin-dashboard.component')
            .then(m => m.AdminDashboardComponent)
      },
      {
        path: 'users',
        title: 'Gestión de usuarios | FitBook',
        loadComponent: () =>
          import('./pages/admin-users.component')
            .then(m => m.AdminUsersComponent)
      },
      {
        path: 'services',
        title: 'Servicios deportivos | FitBook',
        loadComponent: () =>
          import('./pages/servicios.component')
            .then(m => m.ServiciosComponent)
      },
      {
        path: 'reports',
        title: 'Reportes de ocupación | FitBook',
        loadComponent: () =>
          import('./pages/reportes.component')
            .then(m => m.ReportesComponent)
      }
    ]
  },

  {
    path: '**',
    loadComponent: () =>
      import('./pages/not-found.component')
        .then(m => m.NotFoundComponent)
  }

];
