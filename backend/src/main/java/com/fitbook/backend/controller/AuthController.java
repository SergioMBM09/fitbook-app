package com.fitbook.backend.controller;

import com.fitbook.backend.dto.AuthResponseDto;
import com.fitbook.backend.dto.LoginDto;
import com.fitbook.backend.dto.RegisterDto;
import com.fitbook.backend.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponseDto> login(
            @Valid @RequestBody LoginDto loginDto) {

        String token = authService.login(loginDto);
        return ResponseEntity.ok(new AuthResponseDto(token));
    }

    @PostMapping("/register")
    public ResponseEntity<String> register(
            @Valid @RequestBody RegisterDto registerDto) {

        String response = authService.register(registerDto);
        return ResponseEntity.status(201).body(response);
    }
}