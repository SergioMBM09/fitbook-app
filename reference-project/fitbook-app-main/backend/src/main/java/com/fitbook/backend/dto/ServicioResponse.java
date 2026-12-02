package com.fitbook.backend.dto;

import com.fitbook.backend.model.Servicio;
import java.math.BigDecimal;

public record ServicioResponse(Long id, String nombre, String descripcion, String instructor, String horario,
                               int capacidad, BigDecimal precio, long reservados) {

    public static ServicioResponse from(Servicio s, long reservados) {
        return new ServicioResponse(s.getId(), s.getNombre(), s.getDescripcion(), s.getInstructor(),
                s.getHorario(), s.getCapacidad(), s.getPrecio(), reservados);
    }
}
