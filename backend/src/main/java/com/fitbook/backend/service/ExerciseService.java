package com.fitbook.backend.service;

import com.fitbook.backend.dto.ExerciseRequestDto;
import com.fitbook.backend.model.Difficulty;
import com.fitbook.backend.model.Exercise;
import com.fitbook.backend.repository.ExerciseRepository;
import com.fitbook.backend.repository.RoutineRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service
public class ExerciseService {
    private final ExerciseRepository exerciseRepository;
    private final RoutineRepository routineRepository;
    private final UserService userService;

    public ExerciseService(ExerciseRepository exerciseRepository, RoutineRepository routineRepository,
                           UserService userService) {
        this.exerciseRepository = exerciseRepository;
        this.routineRepository = routineRepository;
        this.userService = userService;
    }

    public List<Exercise> search(String email, String search, Difficulty difficulty) {
        return exerciseRepository.search(email, normalize(search), difficulty);
    }

    public Exercise find(String email, Long id) {
        return exerciseRepository.findByIdAndOwnerEmail(id, email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ejercicio no encontrado"));
    }

    public Exercise create(String email, ExerciseRequestDto dto) {
        Exercise exercise = new Exercise();
        exercise.setOwner(userService.findByEmail(email));
        apply(exercise, dto);
        return exerciseRepository.save(exercise);
    }

    public Exercise update(String email, Long id, ExerciseRequestDto dto) {
        Exercise exercise = find(email, id);
        apply(exercise, dto);
        return exerciseRepository.save(exercise);
    }

    @Transactional
    public void delete(String email, Long id) {
        Exercise exercise = find(email, id);
        routineRepository.findByOwnerEmailAndExercisesId(email, id).forEach(routine -> {
            routine.getExercises().remove(exercise);
            routineRepository.save(routine);
        });
        exerciseRepository.delete(exercise);
    }

    private void apply(Exercise exercise, ExerciseRequestDto dto) {
        exercise.setName(dto.name().trim());
        exercise.setDescription(normalize(dto.description()));
        exercise.setMuscleGroup(dto.muscleGroup().trim());
        exercise.setDifficulty(dto.difficulty());
        exercise.setDurationMinutes(dto.durationMinutes());
    }

    private String normalize(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
