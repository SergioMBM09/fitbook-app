package com.fitbook.backend.controller;

import com.fitbook.backend.dto.EntrenadorDTO;
import com.fitbook.backend.entity.Entrenador;
import com.fitbook.backend.service.EntrenadorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/entrenadores")
@RequiredArgsConstructor
public class EntrenadorController {

    private final EntrenadorService entrenadorService;

    @GetMapping
    public List<EntrenadorDTO> listar() {
        return entrenadorService.listar()
                .stream()
                .map(this::convertirADTO)
                .toList();
    }

    @GetMapping("/{id}")
    public EntrenadorDTO buscarPorId(@PathVariable Long id) {
        return convertirADTO(entrenadorService.buscarPorId(id));
    }

    @PostMapping
    public ResponseEntity<EntrenadorDTO> crear(
            @RequestBody EntrenadorDTO dto) {

        Entrenador entrenador = Entrenador.builder()
                .nombre(dto.getNombre())
                .especialidad(dto.getEspecialidad())
                .build();

        Entrenador guardado = entrenadorService.crear(entrenador);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(convertirADTO(guardado));
    }

    @PutMapping("/{id}")
    public EntrenadorDTO actualizar(
            @PathVariable Long id,
            @RequestBody EntrenadorDTO dto) {

        Entrenador datos = Entrenador.builder()
                .nombre(dto.getNombre())
                .especialidad(dto.getEspecialidad())
                .build();

        return convertirADTO(
                entrenadorService.actualizar(id, datos)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {

        entrenadorService.eliminar(id);

        return ResponseEntity.noContent().build();
    }

    private EntrenadorDTO convertirADTO(Entrenador entrenador) {

        return EntrenadorDTO.builder()
                .id(entrenador.getId())
                .nombre(entrenador.getNombre())
                .especialidad(entrenador.getEspecialidad())
                .build();
    }
}