package com.fitbook.backend.service;

import com.fitbook.backend.entity.Clase;
import com.fitbook.backend.repository.ClaseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ClaseService {

    private final ClaseRepository claseRepository;

    public List<Clase> listar() {
        return claseRepository.findAll();
    }

    public Clase buscarPorId(Long id) {
        return claseRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Clase no encontrada con id: " + id));
    }

    public Clase crear(Clase clase) {
        return claseRepository.save(clase);
    }

    public Clase actualizar(Long id, Clase datos) {

        Clase clase = buscarPorId(id);

        clase.setNombre(datos.getNombre());
        clase.setDescripcion(datos.getDescripcion());
        clase.setCapacidadMaxima(datos.getCapacidadMaxima());
        clase.setEstado(datos.getEstado());
        clase.setEntrenador(datos.getEntrenador());

        return claseRepository.save(clase);
    }

    public void eliminar(Long id) {

        Clase clase = buscarPorId(id);
        claseRepository.delete(clase);
    }
}