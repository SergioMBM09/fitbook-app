import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideArrowRight, LucideDumbbell } from '@lucide/angular';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-landing',
  imports: [RouterLink, LucideArrowRight, LucideDumbbell],
  template: `
    <main class="landing-page">
      <section class="landing-hero" id="inicio" aria-labelledby="landing-title">
        <nav class="landing-nav" aria-label="Navegación principal">
          <a class="landing-brand" routerLink="/" aria-label="FitBook, inicio">
            <span class="landing-brand-icon"><svg lucideDumbbell [size]="22" [strokeWidth]="2.2" aria-hidden="true"></svg></span>
            <span>Fit<span>Book</span></span>
          </a>

          <div class="landing-nav-links">
            <a routerLink="/" fragment="inicio">Inicio</a>
            <a href="#funcionalidades">Funcionalidades</a>
            <a href="#servicios">Servicios</a>
            <a href="#nosotros">Nosotros</a>
          </div>

          <div class="landing-nav-actions">
            <a class="landing-login" routerLink="/login">Iniciar sesión</a>
            <a class="landing-register" routerLink="/register">Registrarse</a>
          </div>
        </nav>

        <div class="landing-hero-content">
          <h1 id="landing-title">
            <span>Transforma tu</span>
            <span><em>experiencia </em> <strong>fitness</strong></span>
          </h1>
          <p>Personaliza tus rutinas, descubre nuevos ejercicios y reserva tus actividades deportivas en un solo lugar.</p>
          <a class="landing-cta" [routerLink]="auth.authenticated() ? '/app/dashboard' : '/register'">
            Comienza ahora
            <svg lucideArrowRight [size]="19" [strokeWidth]="2.4" aria-hidden="true"></svg>
          </a>
        </div>

      </section>

      <section class="landing-section landing-features" id="funcionalidades" aria-labelledby="features-title">
        <div class="landing-section-heading">
          <span class="landing-section-kicker">TODO PARA TU PROGRESO</span>
          <h2 id="features-title">Entrena con intención.<br><span>Avanza a tu ritmo.</span></h2>
          <p>Las herramientas que necesitas para mantener cada objetivo en movimiento.</p>
        </div>
        <div class="landing-feature-list">
          <article>
            <span class="landing-feature-number">01</span>
            <div><h3>Tu biblioteca de ejercicios</h3><p>Registra movimientos, grupos musculares, duración y nivel en un solo lugar.</p></div>
          </article>
          <article>
            <span class="landing-feature-number">02</span>
            <div><h3>Rutinas hechas para ti</h3><p>Organiza ejercicios con objetivos claros y sigue tu planificación personal.</p></div>
          </article>
          <article>
            <span class="landing-feature-number">03</span>
            <div><h3>Tu actividad, bajo control</h3><p>Consulta tu progreso y mantén a la vista tus rutinas y actividades reservadas.</p></div>
          </article>
        </div>
      </section>

      <section class="landing-services" id="servicios" aria-labelledby="services-title">
        <div>
          <span class="landing-section-kicker">MÁS FORMAS DE MOVERTE</span>
          <h2 id="services-title">Tu próximo entrenamiento<br>empieza aquí.</h2>
          <p>Explora servicios deportivos, revisa horarios y disponibilidad y reserva tu lugar desde FitBook.</p>
        </div>
        <a class="landing-cta" [routerLink]="auth.authenticated() ? '/app/services' : '/login'">
          Explorar servicios
          <svg lucideArrowRight [size]="19" [strokeWidth]="2.4" aria-hidden="true"></svg>
        </a>
      </section>

      <footer class="landing-footer" id="nosotros">
        <a class="landing-brand" routerLink="/" aria-label="FitBook, inicio">
          <span class="landing-brand-icon"><svg lucideDumbbell [size]="20" [strokeWidth]="2.2" aria-hidden="true"></svg></span>
          <span>Fit<span>Book</span></span>
        </a>
        <p>Tu entrenamiento, tus objetivos, tu ritmo.</p>
        <a routerLink="/register">Empieza con FitBook <svg lucideArrowRight [size]="16" [strokeWidth]="2.2" aria-hidden="true"></svg></a>
      </footer>
    </main>
  `,
})
export class LandingComponent {
  readonly auth = inject(AuthService);
}
