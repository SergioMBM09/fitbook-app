package com.fitbook.backend.dto;

import com.fitbook.backend.model.Difficulty;
import jakarta.validation.constraints.*;

public record ExerciseRequestDto(
        @NotBlank @Size(max = 120) String name,
        @Size(max = 500) String description,
        @NotBlank @Size(max = 80) String muscleGroup,
        @NotNull Difficulty difficulty,
        @NotNull @Min(1) @Max(600) Integer durationMinutes) {
}
