package com.fitbook.backend.controller;

import com.fitbook.backend.dto.ExerciseRequestDto;
import com.fitbook.backend.dto.ExerciseResponseDto;
import com.fitbook.backend.model.Difficulty;
import com.fitbook.backend.service.ExerciseService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/exercises")
public class ExerciseController {
    private final ExerciseService exerciseService;

    public ExerciseController(ExerciseService exerciseService) { this.exerciseService = exerciseService; }

    @GetMapping
    public List<ExerciseResponseDto> search(Authentication auth,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Difficulty difficulty) {
        return exerciseService.search(auth.getName(), search, difficulty).stream()
                .map(ExerciseResponseDto::from).toList();
    }

    @GetMapping("/{id}")
    public ExerciseResponseDto find(Authentication auth, @PathVariable Long id) {
        return ExerciseResponseDto.from(exerciseService.find(auth.getName(), id));
    }

    @PostMapping
    public ResponseEntity<ExerciseResponseDto> create(Authentication auth,
            @Valid @RequestBody ExerciseRequestDto dto) {
        var result = ExerciseResponseDto.from(exerciseService.create(auth.getName(), dto));
        return ResponseEntity.created(URI.create("/api/exercises/" + result.id())).body(result);
    }

    @PutMapping("/{id}")
    public ExerciseResponseDto update(Authentication auth, @PathVariable Long id,
            @Valid @RequestBody ExerciseRequestDto dto) {
        return ExerciseResponseDto.from(exerciseService.update(auth.getName(), id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(Authentication auth, @PathVariable Long id) {
        exerciseService.delete(auth.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
