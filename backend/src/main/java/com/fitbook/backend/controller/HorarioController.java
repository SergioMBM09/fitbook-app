package com.fitbook.backend.controller;

import com.fitbook.backend.dto.HorarioDTO;
import com.fitbook.backend.entity.Clase;
import com.fitbook.backend.entity.Horario;
import com.fitbook.backend.service.ClaseService;
import com.fitbook.backend.service.HorarioService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/horarios")
@RequiredArgsConstructor
public class HorarioController {

    private final HorarioService horarioService;
    private final ClaseService claseService;

    @GetMapping
    public List<HorarioDTO> listar() {
        return horarioService.listar()
                .stream()
                .map(this::convertirADTO)
                .toList();
    }

    @GetMapping("/{id}")
    public HorarioDTO buscarPorId(@PathVariable Long id) {
        return convertirADTO(horarioService.buscarPorId(id));
    }

    @PostMapping
    public ResponseEntity<HorarioDTO> crear(
            @RequestBody HorarioDTO dto) {

        Clase clase = claseService.buscarPorId(dto.getClaseId());

        Horario horario = Horario.builder()
                .fecha(dto.getFecha())
                .horaInicio(dto.getHoraInicio())
                .horaFin(dto.getHoraFin())
                .clase(clase)
                .build();

        Horario guardado = horarioService.crear(horario);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(convertirADTO(guardado));
    }

    @PutMapping("/{id}")
    public HorarioDTO actualizar(
            @PathVariable Long id,
            @RequestBody HorarioDTO dto) {

        Clase clase = claseService.buscarPorId(dto.getClaseId());

        Horario datos = Horario.builder()
                .fecha(dto.getFecha())
                .horaInicio(dto.getHoraInicio())
                .horaFin(dto.getHoraFin())
                .clase(clase)
                .build();

        return convertirADTO(
                horarioService.actualizar(id, datos)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {

        horarioService.eliminar(id);

        return ResponseEntity.noContent().build();
    }

    private HorarioDTO convertirADTO(Horario horario) {

        return HorarioDTO.builder()
                .id(horario.getId())
                .fecha(horario.getFecha())
                .horaInicio(horario.getHoraInicio())
                .horaFin(horario.getHoraFin())
                .claseId(
                        horario.getClase() != null
                                ? horario.getClase().getId()
                                : null
                )
                .build();
    }
}