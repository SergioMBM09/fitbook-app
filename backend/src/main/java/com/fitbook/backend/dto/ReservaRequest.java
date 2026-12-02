package com.fitbook.backend.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record ReservaRequest(@NotNull @Positive Long servicioId) {}
