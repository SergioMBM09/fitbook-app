package com.fitbook.backend.dto;

import com.fitbook.backend.model.Servicio;

import java.math.BigDecimal;

public record ServicioResponse(Long id, String nombre, String descripcion, String instructor, String horario,
                               int capacidad, BigDecimal precio, long reservados, long cuposDisponibles) {
    public static ServicioResponse from(Servicio servicio, long reservados) {
        return new ServicioResponse(servicio.getId(), servicio.getNombre(), servicio.getDescripcion(),
                servicio.getInstructor(), servicio.getHorario(), servicio.getCapacidad(), servicio.getPrecio(),
                reservados, Math.max(0, servicio.getCapacidad() - reservados));
    }
}
