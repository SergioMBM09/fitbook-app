import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../services/admin.service';

@Component({
  selector: 'app-client-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './client-dashboard.html',
  styleUrls: ['./client-dashboard.css']
})
export class ClientDashboardComponent implements OnInit {
  servicios: any[] = [];
  mensaje: string = '';

  constructor(private apiService: AdminService) {}

  ngOnInit(): void {
    this.cargarServicios();
  }

  cargarServicios(): void {
    this.apiService.getServicios().subscribe({
      next: (data) => this.servicios = data,
      error: (err) => console.error('Error al cargar servicios', err)
    });
  }

  reservar(servicioId: number): void {

    const nuevaReserva = {
      usuario: { id: 1 },
      servicio: { id: servicioId },
      fechaReserva: new Date().toISOString()
    };

    this.apiService.crearReserva(nuevaReserva).subscribe({
      next: (res) => {
        this.mensaje = '¡Reserva confirmada con éxito!';
        setTimeout(() => this.mensaje = '', 3000);
      },
      error: (err) => {
        console.error(err);
        this.mensaje = 'Error al procesar la reserva.';
      }
    });
  }
}
