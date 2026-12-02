package com.fitbook.backend.dto;

import java.util.List;

public record AuthResponseDto(String accessToken, String email, List<String> roles) {}
