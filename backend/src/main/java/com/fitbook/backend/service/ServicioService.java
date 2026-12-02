package com.fitbook.backend.service;

import com.fitbook.backend.dto.ServicioRequest;
import com.fitbook.backend.dto.ServicioResponse;
import com.fitbook.backend.model.Servicio;
import com.fitbook.backend.repository.ReservaRepository;
import com.fitbook.backend.repository.ServicioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class ServicioService {
    private final ServicioRepository servicios;
    private final ReservaRepository reservas;

    public ServicioService(ServicioRepository servicios, ReservaRepository reservas) {
        this.servicios = servicios;
        this.reservas = reservas;
    }

    @Transactional(readOnly = true)
    public List<ServicioResponse> listar() {
        return servicios.findAll().stream()
                .map(servicio -> ServicioResponse.from(servicio, reservas.countByServicioId(servicio.getId())))
                .toList();
    }

    @Transactional
    public ServicioResponse crear(ServicioRequest request) {
        Servicio servicio = apply(new Servicio(), request);
        servicio = servicios.save(servicio);
        return ServicioResponse.from(servicio, 0);
    }

    @Transactional
    public ServicioResponse actualizar(Long id, ServicioRequest request) {
        Servicio servicio = findForUpdate(id);
        long reservados = reservas.countByServicioId(id);
        if (request.capacidad() < reservados) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "La capacidad no puede ser menor a las reservas actuales (" + reservados + ")");
        }
        apply(servicio, request);
        return ServicioResponse.from(servicios.save(servicio), reservados);
    }

    @Transactional
    public void eliminar(Long id) {
        Servicio servicio = findForUpdate(id);
        long reservados = reservas.countByServicioId(id);
        if (reservados > 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "No se puede eliminar un servicio con reservas activas; cancela las reservas primero");
        }
        servicios.delete(servicio);
    }

    private Servicio findForUpdate(Long id) {
        return servicios.findForUpdate(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Servicio no encontrado"));
    }

    private Servicio apply(Servicio servicio, ServicioRequest request) {
        servicio.setNombre(request.nombre().trim());
        servicio.setDescripcion(normalize(request.descripcion()));
        servicio.setInstructor(normalize(request.instructor()));
        servicio.setHorario(normalize(request.horario()));
        servicio.setCapacidad(request.capacidad());
        servicio.setPrecio(request.precio());
        return servicio;
    }

    private String normalize(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
