package com.fitbook.backend.service;

import com.fitbook.backend.entity.Horario;
import com.fitbook.backend.repository.HorarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class HorarioService {

    private final HorarioRepository horarioRepository;

    public List<Horario> listar() {
        return horarioRepository.findAll();
    }

    public Horario buscarPorId(Long id) {
        return horarioRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Horario no encontrado con id: " + id));
    }

    public Horario crear(Horario horario) {
        return horarioRepository.save(horario);
    }

    public Horario actualizar(Long id, Horario datos) {

        Horario horario = buscarPorId(id);

        horario.setFecha(datos.getFecha());
        horario.setHoraInicio(datos.getHoraInicio());
        horario.setHoraFin(datos.getHoraFin());
        horario.setClase(datos.getClase());

        return horarioRepository.save(horario);
    }

    public void eliminar(Long id) {

        Horario horario = buscarPorId(id);
        horarioRepository.delete(horario);
    }
}