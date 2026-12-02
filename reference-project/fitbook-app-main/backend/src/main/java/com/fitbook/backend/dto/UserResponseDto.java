package com.fitbook.backend.dto;

import com.fitbook.backend.model.User;

import java.util.Set;
import java.util.stream.Collectors;

public record UserResponseDto(Long id, String name, String email, Set<String> roles) {
    public static UserResponseDto from(User user) {
        return new UserResponseDto(user.getId(), user.getName(), user.getEmail(),
                user.getRoles().stream().map(role -> role.getName().name()).collect(Collectors.toUnmodifiableSet()));
    }
}
