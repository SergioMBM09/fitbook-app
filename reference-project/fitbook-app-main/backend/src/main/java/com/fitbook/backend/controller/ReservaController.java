package com.fitbook.backend.controller;

import com.fitbook.backend.dto.ReservaRequest;
import com.fitbook.backend.dto.ReservaResponse;
import com.fitbook.backend.service.ReservaService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reservas")
public class ReservaController {

    private final ReservaService service;

    public ReservaController(ReservaService service) {
        this.service = service;
    }

    @GetMapping
    public List<ReservaResponse> mias(Authentication auth) {
        return service.mias(auth.getName());
    }

    @PostMapping
    public ResponseEntity<ReservaResponse> crear(Authentication auth, @Valid @RequestBody ReservaRequest request) {
        return ResponseEntity.status(201).body(service.crear(auth.getName(), request.servicioId()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> cancelar(Authentication auth, @PathVariable Long id) {
        service.cancelar(auth.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
