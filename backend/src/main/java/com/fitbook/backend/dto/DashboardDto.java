package com.fitbook.backend.dto;

import java.time.Instant;
import java.util.List;

public record DashboardDto(UserResponseDto user, long routineCount, long activeRoutineCount,
                           long exerciseCount, List<ActivityDto> recentActivities) {
    public record ActivityDto(String type, String title, Instant occurredAt) {}
}
