package com.fitbook.backend;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import java.util.Map;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class FitbookApiIntegrationTests {
    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;

    @Test
    void authenticatedUserCanManageExercisesAndRoutines() throws Exception {
        String email = "integration@fitbook.test";
        mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("name", "Integration Test", "email", email,
                                "password", "FitbookTest#2026"))))
                .andExpect(status().isCreated());
        String login = mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("email", " INTEGRATION@FITBOOK.TEST ", "password", "FitbookTest#2026"))))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        String bearer = "Bearer " + objectMapper.readTree(login).get("accessToken").asText();

        mockMvc.perform(get("/api/dashboard")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/dashboard").header("Authorization", "Bearer invalid-token"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/users/me").header("Authorization", bearer))
                .andExpect(status().isOk()).andExpect(jsonPath("$.email").value(email));

        mockMvc.perform(get("/api/users").header("Authorization", bearer))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/exercises").header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("name", "Bad", "muscleGroup", "Legs",
                                "difficulty", "INVALIDO", "durationMinutes", 10))))
                .andExpect(status().isBadRequest());

        String exerciseJson = mockMvc.perform(post("/api/exercises").header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON).content(json(Map.of(
                                "name", "Squat", "description", "Test", "muscleGroup", "Legs",
                                "difficulty", "PRINCIPIANTE", "durationMinutes", 10))))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long exerciseId = objectMapper.readTree(exerciseJson).get("id").asLong();

        mockMvc.perform(put("/api/exercises/{id}", exerciseId).header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON).content(json(Map.of(
                                "name", "Updated Squat", "description", "Updated", "muscleGroup", "Legs",
                                "difficulty", "INTERMEDIO", "durationMinutes", 12))))
                .andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Updated Squat"));
        mockMvc.perform(get("/api/exercises/{id}", exerciseId).header("Authorization", bearer))
                .andExpect(status().isOk()).andExpect(jsonPath("$.difficulty").value("INTERMEDIO"));

        String routineJson = mockMvc.perform(post("/api/routines").header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON).content(json(Map.of(
                                "name", "Strength", "description", "Test", "goal", "Strength",
                                "active", true, "exerciseIds", new long[]{exerciseId}))))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.exercises.length()").value(1))
                .andReturn().getResponse().getContentAsString();
        long routineId = objectMapper.readTree(routineJson).get("id").asLong();

        mockMvc.perform(put("/api/routines/{id}", routineId).header("Authorization", bearer)
                        .contentType(MediaType.APPLICATION_JSON).content(json(Map.of(
                                "name", "Updated Strength", "description", "Updated", "goal", "Power",
                                "active", false, "exerciseIds", new long[]{exerciseId}))))
                .andExpect(status().isOk()).andExpect(jsonPath("$.active").value(false));
        mockMvc.perform(get("/api/dashboard").header("Authorization", bearer))
                .andExpect(status().isOk()).andExpect(jsonPath("$.routineCount").value(1))
                .andExpect(jsonPath("$.exerciseCount").value(1));
        mockMvc.perform(delete("/api/routines/{id}", routineId).header("Authorization", bearer))
                .andExpect(status().isNoContent());
        mockMvc.perform(delete("/api/exercises/{id}", exerciseId).header("Authorization", bearer))
                .andExpect(status().isNoContent());
    }

    private String json(Object value) throws Exception { return objectMapper.writeValueAsString(value); }
}
