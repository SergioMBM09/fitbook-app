package com.fitbook.backend.controller;

import com.fitbook.backend.dto.UserResponseDto;
import com.fitbook.backend.dto.UserUpdateDto;
import com.fitbook.backend.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import com.fitbook.backend.model.RoleEnum;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {
    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public List<UserResponseDto> findAll(@RequestParam(required = false) RoleEnum role) {
        var users = role == null ? userService.findAll() : userService.findAllByRole(role);
        return users.stream().map(UserResponseDto::from).toList();
    }

    @GetMapping("/{id}")
    public UserResponseDto findById(@PathVariable Long id) {
        return UserResponseDto.from(userService.findById(id));
    }

    @PutMapping("/{id}")
    public UserResponseDto update(@PathVariable Long id, @Valid @RequestBody UserUpdateDto dto) {
        return UserResponseDto.from(userService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        userService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
