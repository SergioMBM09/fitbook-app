import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import type { Clase } from '../models/clase';
import type { Entrenador } from '../models/entrenador';
import type { Horario } from '../models/horario';

import { ClaseService } from '../services/clase.service';
import { EntrenadorService } from '../services/entrenador.service';
import { HorarioService } from '../services/horario.service';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css'
})
export class Catalogo implements OnInit {

  clases: Clase[] = [];
  entrenadores: Entrenador[] = [];
  horarios: Horario[] = [];

  constructor(
    private claseService: ClaseService,
    private entrenadorService: EntrenadorService,
    private horarioService: HorarioService
  ) {}

  ngOnInit(): void {
    this.cargarClases();
    this.cargarEntrenadores();
    this.cargarHorarios();
  }

  cargarClases(): void {
    this.claseService.listar().subscribe({
      next: (data: Clase[]) => {
        this.clases = data;
      },
      error: (error: unknown) => {
        console.error('Error al cargar las clases', error);
      }
    });
  }

  cargarEntrenadores(): void {
    this.entrenadorService.listar().subscribe({
      next: (data: Entrenador[]) => {
        this.entrenadores = data;
      },
      error: (error: unknown) => {
        console.error('Error al cargar los entrenadores', error);
      }
    });
  }

  cargarHorarios(): void {
    this.horarioService.listar().subscribe({
      next: (data: Horario[]) => {
        this.horarios = data;
      },
      error: (error: unknown) => {
        console.error('Error al cargar los horarios', error);
      }
    });
  }

  obtenerNombreEntrenador(entrenadorId: number): string {
    const entrenador = this.entrenadores.find(
      item => item.id === entrenadorId
    );

    return entrenador ? entrenador.nombre : 'Sin entrenador';
  }

  obtenerHorariosClase(claseId?: number): Horario[] {
    if (!claseId) {
      return [];
    }

    return this.horarios.filter(
      horario => horario.claseId === claseId
    );
  }
}
