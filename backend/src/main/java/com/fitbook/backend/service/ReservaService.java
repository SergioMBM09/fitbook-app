package com.fitbook.backend.service;

import com.fitbook.backend.dto.ReservaResponse;
import com.fitbook.backend.model.Reserva;
import com.fitbook.backend.model.Servicio;
import com.fitbook.backend.model.User;
import com.fitbook.backend.repository.ReservaRepository;
import com.fitbook.backend.repository.ServicioRepository;
import com.fitbook.backend.repository.UserRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ReservaService {
    private final ReservaRepository reservas;
    private final ServicioRepository servicios;
    private final UserRepository users;

    public ReservaService(ReservaRepository reservas, ServicioRepository servicios, UserRepository users) {
        this.reservas = reservas;
        this.servicios = servicios;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<ReservaResponse> mias(String email) {
        return reservas.findMine(email).stream().map(ReservaResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<ReservaResponse> todas() {
        return reservas.findAllWithDetails().stream().map(ReservaResponse::from).toList();
    }

    @Transactional
    public ReservaResponse crear(String email, Long servicioId) {
        User user = users.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuario no encontrado"));
        Servicio servicio = servicios.findForUpdate(servicioId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Servicio no encontrado"));

        if (reservas.existsByUsuarioIdAndServicioId(user.getId(), servicioId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya reservaste este servicio");
        }
        if (reservas.countByServicioId(servicioId) >= servicio.getCapacidad()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "No hay cupos disponibles");
        }

        try {
            return ReservaResponse.from(reservas.saveAndFlush(new Reserva(user, servicio)));
        } catch (DataIntegrityViolationException exception) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya reservaste este servicio", exception);
        }
    }

    @Transactional
    public void cancelar(String email, Long id) {
        Reserva reserva = reservas.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Reserva no encontrada"));
        if (!reserva.getUsuario().getEmail().equalsIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No puedes cancelar reservas de otros usuarios");
        }
        reservas.delete(reserva);
    }
}
