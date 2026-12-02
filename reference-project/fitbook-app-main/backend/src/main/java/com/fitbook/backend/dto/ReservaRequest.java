package com.fitbook.backend.dto;

import jakarta.validation.constraints.NotNull;

public record ReservaRequest(@NotNull Long servicioId) {}
