package com.fitbook.backend.dto;

import com.fitbook.backend.model.Routine;
import java.time.Instant;
import java.util.List;

public record RoutineResponseDto(Long id, String name, String description, String goal, boolean active,
                                 List<ExerciseResponseDto> exercises, Instant createdAt, Instant updatedAt) {
    public static RoutineResponseDto from(Routine routine) {
        return new RoutineResponseDto(routine.getId(), routine.getName(), routine.getDescription(),
                routine.getGoal(), routine.isActive(), routine.getExercises().stream()
                .map(ExerciseResponseDto::from).toList(), routine.getCreatedAt(), routine.getUpdatedAt());
    }
}
