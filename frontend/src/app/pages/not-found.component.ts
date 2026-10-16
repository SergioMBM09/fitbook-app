import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({ selector: 'app-not-found', imports: [RouterLink], template: `<main class="not-found"><span>404</span><h1>Esta página no está disponible</h1><p>La dirección puede ser incorrecta o la página fue movida.</p><a class="button button-primary" routerLink="/">Volver a FitBook</a></main>` })
export class NotFoundComponent {}
