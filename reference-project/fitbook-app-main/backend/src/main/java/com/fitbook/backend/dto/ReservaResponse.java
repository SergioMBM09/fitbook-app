package com.fitbook.backend.dto;

import com.fitbook.backend.model.Reserva;
import java.math.BigDecimal;
import java.time.Instant;

public record ReservaResponse(Long id, Long servicioId, String servicioNombre,
                              BigDecimal precio, Instant creadaEn) {

    public static ReservaResponse from(Reserva r) {
        return new ReservaResponse(r.getId(), r.getServicio().getId(), r.getServicio().getNombre(),
                r.getServicio().getPrecio(), r.getCreadaEn());
    }
}
