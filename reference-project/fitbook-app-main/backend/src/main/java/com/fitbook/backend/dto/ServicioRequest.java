package com.fitbook.backend.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record ServicioRequest(
        @NotBlank @Size(max = 100) String nombre,
        @Size(max = 500) String descripcion,
        @Size(max = 100) String instructor,
        @Size(max = 100) String horario,
        @Min(1) int capacidad,
        @NotNull @DecimalMin("0.00") BigDecimal precio) {}
