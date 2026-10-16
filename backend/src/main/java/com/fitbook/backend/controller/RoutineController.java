package com.fitbook.backend.controller;

import com.fitbook.backend.dto.RoutineRequestDto;
import com.fitbook.backend.dto.RoutineResponseDto;
import com.fitbook.backend.service.RoutineService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/routines")
public class RoutineController {
    private final RoutineService routineService;

    public RoutineController(RoutineService routineService) { this.routineService = routineService; }

    @GetMapping
    public List<RoutineResponseDto> search(Authentication auth,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean active) {
        return routineService.search(auth.getName(), search, active).stream()
                .map(RoutineResponseDto::from).toList();
    }

    @GetMapping("/{id}")
    public RoutineResponseDto find(Authentication auth, @PathVariable Long id) {
        return RoutineResponseDto.from(routineService.find(auth.getName(), id));
    }

    @PostMapping
    public ResponseEntity<RoutineResponseDto> create(Authentication auth,
            @Valid @RequestBody RoutineRequestDto dto) {
        var result = RoutineResponseDto.from(routineService.create(auth.getName(), dto));
        return ResponseEntity.created(URI.create("/api/routines/" + result.id())).body(result);
    }

    @PutMapping("/{id}")
    public RoutineResponseDto update(Authentication auth, @PathVariable Long id,
            @Valid @RequestBody RoutineRequestDto dto) {
        return RoutineResponseDto.from(routineService.update(auth.getName(), id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(Authentication auth, @PathVariable Long id) {
        routineService.delete(auth.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
