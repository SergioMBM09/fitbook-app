import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { LucideDumbbell } from '@lucide/angular';

@Component({
  selector: 'app-landing',
  imports: [RouterLink, LucideDumbbell],
  template: `
    <main class="landing">
      <nav class="public-nav container">
        <a class="brand" routerLink="/"><span class="brand-mark"><svg lucideDumbbell [size]="20" [strokeWidth]="2" aria-hidden="true"></svg></span> <span>FitBook</span></a>
        <div class="nav-actions">
          @if (auth.authenticated()) {
            <a class="button button-primary" routerLink="/app/dashboard">Ir al panel</a>
          } @else {
            <a class="button button-ghost" routerLink="/login">Iniciar sesión</a>
            <a class="button button-primary" routerLink="/register">Crear cuenta</a>
          }
        </div>
      </nav>
      <section class="hero container">
        <div class="hero-copy">
          <span class="eyebrow">Tu entrenamiento, en orden</span>
          <h1>Avanza con una rutina que sí puedes seguir.</h1>
          <p>FitBook reúne tus ejercicios y rutinas en un espacio sencillo para que organices cada entrenamiento con claridad.</p>
          <div class="hero-actions">
            <a class="button button-primary button-large" [routerLink]="auth.authenticated() ? '/app/dashboard' : '/register'">Comenzar ahora</a>
            <a class="button button-secondary button-large" routerLink="/login">Ya tengo una cuenta</a>
          </div>
        </div>
        <div class="hero-preview" aria-label="Vista previa de FitBook">
          <div class="preview-head"><span></span><span></span><span></span></div>
          <div class="preview-body">
            <div class="preview-title"></div>
            <div class="preview-stats"><i></i><i></i><i></i></div>
            <div class="preview-row"><b>Rutina de fuerza</b><small>4 ejercicios</small></div>
            <div class="preview-row"><b>Movilidad diaria</b><small>6 ejercicios</small></div>
          </div>
        </div>
      </section>
      <section class="features container">
        <article><span>01</span><h2>Biblioteca personal</h2><p>Registra ejercicios con duración, nivel y grupo muscular.</p></article>
        <article><span>02</span><h2>Rutinas a tu medida</h2><p>Agrupa tus ejercicios y mantén tus objetivos siempre visibles.</p></article>
        <article><span>03</span><h2>Información real</h2><p>Consulta un resumen construido únicamente con tus datos guardados.</p></article>
      </section>
    </main>
  `
})
export class LandingComponent { readonly auth = inject(AuthService); }
