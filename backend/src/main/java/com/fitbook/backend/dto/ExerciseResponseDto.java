package com.fitbook.backend.dto;

import com.fitbook.backend.model.Difficulty;
import com.fitbook.backend.model.Exercise;
import java.time.Instant;

public record ExerciseResponseDto(Long id, String name, String description, String muscleGroup,
                                  Difficulty difficulty, Integer durationMinutes,
                                  Instant createdAt, Instant updatedAt) {
    public static ExerciseResponseDto from(Exercise exercise) {
        return new ExerciseResponseDto(exercise.getId(), exercise.getName(), exercise.getDescription(),
                exercise.getMuscleGroup(), exercise.getDifficulty(), exercise.getDurationMinutes(),
                exercise.getCreatedAt(), exercise.getUpdatedAt());
    }
}
