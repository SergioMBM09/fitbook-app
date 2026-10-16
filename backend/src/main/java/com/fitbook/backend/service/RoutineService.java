package com.fitbook.backend.service;

import com.fitbook.backend.dto.RoutineRequestDto;
import com.fitbook.backend.model.Exercise;
import com.fitbook.backend.model.Routine;
import com.fitbook.backend.repository.ExerciseRepository;
import com.fitbook.backend.repository.RoutineRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Service
public class RoutineService {
    private final RoutineRepository routineRepository;
    private final ExerciseRepository exerciseRepository;
    private final UserService userService;

    public RoutineService(RoutineRepository routineRepository, ExerciseRepository exerciseRepository,
                          UserService userService) {
        this.routineRepository = routineRepository;
        this.exerciseRepository = exerciseRepository;
        this.userService = userService;
    }

    public List<Routine> search(String email, String search, Boolean active) {
        return routineRepository.search(email, normalize(search), active);
    }

    public Routine find(String email, Long id) {
        return routineRepository.findDetailed(id, email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Rutina no encontrada"));
    }

    public Routine create(String email, RoutineRequestDto dto) {
        Routine routine = new Routine();
        routine.setOwner(userService.findByEmail(email));
        apply(routine, email, dto);
        return routineRepository.save(routine);
    }

    public Routine update(String email, Long id, RoutineRequestDto dto) {
        Routine routine = find(email, id);
        apply(routine, email, dto);
        return routineRepository.save(routine);
    }

    public void delete(String email, Long id) {
        routineRepository.delete(find(email, id));
    }

    private void apply(Routine routine, String email, RoutineRequestDto dto) {
        routine.setName(dto.name().trim());
        routine.setDescription(normalize(dto.description()));
        routine.setGoal(dto.goal().trim());
        routine.setActive(dto.active());
        Set<Long> ids = dto.exerciseIds() == null ? Set.of() : dto.exerciseIds();
        List<Exercise> exercises = exerciseRepository.findAllByIdInAndOwnerEmail(ids, email);
        if (exercises.size() != ids.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Uno o más ejercicios no existen o no pertenecen al usuario");
        }
        routine.setExercises(new LinkedHashSet<>(exercises));
    }

    private String normalize(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
