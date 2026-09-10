package com.fitbook.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ClaseDTO {

    private Long id;
    private String nombre;
    private String descripcion;
    private Integer capacidadMaxima;
    private String estado;
    private Long entrenadorId;
}