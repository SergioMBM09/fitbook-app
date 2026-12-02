package com.fitbook.backend.dto;

import com.fitbook.backend.model.Reserva;

import java.math.BigDecimal;
import java.time.Instant;

public record ReservaResponse(Long id, Long servicioId, String servicioNombre, BigDecimal precio,
                              Instant creadaEn, Long usuarioId, String usuarioEmail) {
    public static ReservaResponse from(Reserva reserva) {
        return new ReservaResponse(reserva.getId(), reserva.getServicio().getId(),
                reserva.getServicio().getNombre(), reserva.getServicio().getPrecio(),
                reserva.getCreadaEn(), reserva.getUsuario().getId(), reserva.getUsuario().getEmail());
    }
}
