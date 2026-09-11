import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.css']
})
export class AdminDashboardComponent implements OnInit {

  stats = {
    totalUsuarios: 15,
    totalReservas: 42,
    clasesActivas: 6
  };

  usuarios = [
    { id: 1, nombre: 'Juan Pérez', email: 'cliente@fitbook.com', estado: 'Activo' },
    { id: 2, nombre: 'María Gómez', email: 'maria@fitbook.com', estado: 'Activo' },
    { id: 3, nombre: 'Carlos Ruiz', email: 'carlos@fitbook.com', estado: 'Inactivo' }
  ];

  reservas = [
    { id: 101, cliente: 'Juan Pérez', clase: 'Spinning Avanzado', fecha: '2026-09-12', estado: 'Confirmada' },
    { id: 102, cliente: 'María Gómez', clase: 'Yoga y Pilates', fecha: '2026-09-13', estado: 'Pendiente' },
    { id: 103, cliente: 'Carlos Ruiz', clase: 'Entrenamiento Funcional', fecha: '2026-09-14', estado: 'Cancelada' }
  ];

  ngOnInit(): void {}
}
