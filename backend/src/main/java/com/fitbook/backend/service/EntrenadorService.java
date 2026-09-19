package com.fitbook.backend.service;

import com.fitbook.backend.entity.Entrenador;
import com.fitbook.backend.repository.EntrenadorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class EntrenadorService {

    private final EntrenadorRepository entrenadorRepository;

    public List<Entrenador> listar() {
        return entrenadorRepository.findAll();
    }

    public Entrenador buscarPorId(Long id) {
        return entrenadorRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Entrenador no encontrado con id: " + id));
    }

    public Entrenador crear(Entrenador entrenador) {
        return entrenadorRepository.save(entrenador);
    }

    public Entrenador actualizar(Long id, Entrenador datos) {

        Entrenador entrenador = buscarPorId(id);

        entrenador.setNombre(datos.getNombre());
        entrenador.setEspecialidad(datos.getEspecialidad());

        return entrenadorRepository.save(entrenador);
    }

    public void eliminar(Long id) {

        Entrenador entrenador = buscarPorId(id);
        entrenadorRepository.delete(entrenador);
    }
}