package com.fitbook.backend.service;

import com.fitbook.backend.dto.DashboardDto;
import com.fitbook.backend.dto.UserResponseDto;
import com.fitbook.backend.repository.ExerciseRepository;
import com.fitbook.backend.repository.RoutineRepository;
import org.springframework.stereotype.Service;
import java.util.Comparator;
import java.util.stream.Stream;

@Service
public class DashboardService {
    private final UserService userService;
    private final RoutineRepository routineRepository;
    private final ExerciseRepository exerciseRepository;

    public DashboardService(UserService userService, RoutineRepository routineRepository,
                            ExerciseRepository exerciseRepository) {
        this.userService = userService;
        this.routineRepository = routineRepository;
        this.exerciseRepository = exerciseRepository;
    }

    public DashboardDto get(String email) {
        var routines = routineRepository.findTop5ByOwnerEmailOrderByUpdatedAtDesc(email).stream()
                .map(r -> new DashboardDto.ActivityDto("RUTINA", r.getName(), r.getUpdatedAt()));
        var exercises = exerciseRepository.findTop5ByOwnerEmailOrderByUpdatedAtDesc(email).stream()
                .map(e -> new DashboardDto.ActivityDto("EJERCICIO", e.getName(), e.getUpdatedAt()));
        var activities = Stream.concat(routines, exercises)
                .sorted(Comparator.comparing(DashboardDto.ActivityDto::occurredAt).reversed())
                .limit(5).toList();
        return new DashboardDto(UserResponseDto.from(userService.findByEmail(email)),
                routineRepository.countByOwnerEmail(email),
                routineRepository.countByOwnerEmailAndActiveTrue(email),
                exerciseRepository.countByOwnerEmail(email), activities);
    }
}
