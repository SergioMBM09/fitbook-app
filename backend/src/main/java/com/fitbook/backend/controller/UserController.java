package com.fitbook.backend.controller;

import com.fitbook.backend.dto.UserResponseDto;
import com.fitbook.backend.dto.UserUpdateDto;
import com.fitbook.backend.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;

import java.util.List;

import com.fitbook.backend.model.RoleEnum;

@RestController
@RequestMapping("/api/users")
public class UserController {
    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<UserResponseDto> findAll(@RequestParam(required = false) RoleEnum role) {
        var users = role == null ? userService.findAll() : userService.findAllByRole(role);
        return users.stream().map(UserResponseDto::from).toList();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public UserResponseDto findById(@PathVariable Long id) {
        return UserResponseDto.from(userService.findById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public UserResponseDto update(@PathVariable Long id, @Valid @RequestBody UserUpdateDto dto) {
        return UserResponseDto.from(userService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        userService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    public UserResponseDto current(Authentication authentication) {
        return UserResponseDto.from(userService.findByEmail(authentication.getName()));
    }

    @PutMapping("/me")
    public UserResponseDto updateCurrent(Authentication authentication,
                                         @Valid @RequestBody UserUpdateDto dto) {
        return UserResponseDto.from(userService.updateCurrent(authentication.getName(), dto));
    }

    @DeleteMapping("/me")
    public ResponseEntity<Void> deleteCurrent(Authentication authentication) {
        userService.delete(userService.findByEmail(authentication.getName()).getId());
        return ResponseEntity.noContent().build();
    }
}
