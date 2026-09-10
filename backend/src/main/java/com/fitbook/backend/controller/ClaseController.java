package com.fitbook.backend.controller;

import com.fitbook.backend.dto.ClaseDTO;
import com.fitbook.backend.entity.Clase;
import com.fitbook.backend.entity.Entrenador;
import com.fitbook.backend.service.ClaseService;
import com.fitbook.backend.service.EntrenadorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/clases")
@RequiredArgsConstructor
public class ClaseController {

    private final ClaseService claseService;
    private final EntrenadorService entrenadorService;

    @GetMapping
    public List<ClaseDTO> listar() {
        return claseService.listar()
                .stream()
                .map(this::convertirADTO)
                .toList();
    }

    @GetMapping("/{id}")
    public ClaseDTO buscarPorId(@PathVariable Long id) {
        return convertirADTO(claseService.buscarPorId(id));
    }

    @PostMapping
    public ResponseEntity<ClaseDTO> crear(
            @RequestBody ClaseDTO dto) {

        Entrenador entrenador =
                entrenadorService.buscarPorId(dto.getEntrenadorId());

        Clase clase = Clase.builder()
                .nombre(dto.getNombre())
                .descripcion(dto.getDescripcion())
                .capacidadMaxima(dto.getCapacidadMaxima())
                .estado(dto.getEstado())
                .entrenador(entrenador)
                .build();

        Clase guardada = claseService.crear(clase);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(convertirADTO(guardada));
    }

    @PutMapping("/{id}")
    public ClaseDTO actualizar(
            @PathVariable Long id,
            @RequestBody ClaseDTO dto) {

        Entrenador entrenador =
                entrenadorService.buscarPorId(dto.getEntrenadorId());

        Clase datos = Clase.builder()
                .nombre(dto.getNombre())
                .descripcion(dto.getDescripcion())
                .capacidadMaxima(dto.getCapacidadMaxima())
                .estado(dto.getEstado())
                .entrenador(entrenador)
                .build();

        return convertirADTO(
                claseService.actualizar(id, datos)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {

        claseService.eliminar(id);

        return ResponseEntity.noContent().build();
    }

    private ClaseDTO convertirADTO(Clase clase) {

        return ClaseDTO.builder()
                .id(clase.getId())
                .nombre(clase.getNombre())
                .descripcion(clase.getDescripcion())
                .capacidadMaxima(clase.getCapacidadMaxima())
                .estado(clase.getEstado())
                .entrenadorId(
                        clase.getEntrenador() != null
                                ? clase.getEntrenador().getId()
                                : null
                )
                .build();
    }
}