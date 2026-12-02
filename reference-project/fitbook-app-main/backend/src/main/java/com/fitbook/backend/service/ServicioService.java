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

    public List<ServicioResponse> listar() {
        return servicios.findAll().stream().map(this::toResponse).toList();
    }

    public ServicioResponse crear(ServicioRequest request) {
        return toResponse(servicios.save(apply(new Servicio(), request)));
    }

    @Transactional
    public ServicioResponse actualizar(Long id, ServicioRequest request) {
        Servicio servicio = find(id);
        long reservados = reservas.countByServicioId(id);
        if (request.capacidad() < reservados) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "La capacidad no puede ser menor a las reservas actuales (" + reservados + ")");
        }
        return toResponse(servicios.save(apply(servicio, request)));
    }

    @Transactional
    public void eliminar(Long id) {
        Servicio servicio = find(id);
        reservas.deleteByServicioId(id);
        servicios.delete(servicio);
    }

    private Servicio find(Long id) {
        return servicios.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Servicio no encontrado"));
    }

    private Servicio apply(Servicio servicio, ServicioRequest request) {
        servicio.setNombre(request.nombre().trim());
        servicio.setDescripcion(request.descripcion());
        servicio.setInstructor(request.instructor());
        servicio.setHorario(request.horario());
        servicio.setCapacidad(request.capacidad());
        servicio.setPrecio(request.precio());
        return servicio;
    }

    private ServicioResponse toResponse(Servicio servicio) {
        return ServicioResponse.from(servicio, reservas.countByServicioId(servicio.getId()));
    }
}
