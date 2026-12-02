package com.fitbook.backend;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import com.fitbook.backend.model.RoleEnum;
import com.fitbook.backend.model.User;
import com.fitbook.backend.repository.RoleRepository;
import com.fitbook.backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.util.Map;
import java.util.HashSet;
import java.util.Set;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class FitbookApiIntegrationTests {
    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @Autowired RoleRepository roleRepository;
    @Autowired UserRepository userRepository;
    @Autowired PasswordEncoder passwordEncoder;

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

    @Test
    void deletingCurrentUserRemovesOwnedDataWithoutAffectingOtherUsers() throws Exception {
        String deletedEmail = "delete-me@fitbook.test";
        String survivorEmail = "survivor@fitbook.test";

        for (String email : new String[]{deletedEmail, survivorEmail}) {
            mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                            .content(json(Map.of("name", email.split("@")[0], "email", email,
                                    "password", "FitbookTest#2026"))))
                    .andExpect(status().isCreated());
        }

        String deletedLogin = mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("email", deletedEmail, "password", "FitbookTest#2026"))))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        String deletedBearer = "Bearer " + objectMapper.readTree(deletedLogin).get("accessToken").asText();

        String deletedProfile = mockMvc.perform(get("/api/users/me").header("Authorization", deletedBearer))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        long deletedId = objectMapper.readTree(deletedProfile).get("id").asLong();

        String survivorLogin = mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("email", survivorEmail, "password", "FitbookTest#2026"))))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        String survivorBearer = "Bearer " + objectMapper.readTree(survivorLogin).get("accessToken").asText();

        String deletedExerciseJson = mockMvc.perform(post("/api/exercises").header("Authorization", deletedBearer)
                        .contentType(MediaType.APPLICATION_JSON).content(json(Map.of(
                                "name", "Owned Squat", "description", "To delete", "muscleGroup", "Legs",
                                "difficulty", "PRINCIPIANTE", "durationMinutes", 10))))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long deletedExerciseId = objectMapper.readTree(deletedExerciseJson).get("id").asLong();

        mockMvc.perform(post("/api/routines").header("Authorization", deletedBearer)
                        .contentType(MediaType.APPLICATION_JSON).content(json(Map.of(
                                "name", "Owned Routine", "description", "To delete", "goal", "Strength",
                                "active", true, "exerciseIds", new long[]{deletedExerciseId}))))
                .andExpect(status().isCreated());

        String survivorExerciseJson = mockMvc.perform(post("/api/exercises").header("Authorization", survivorBearer)
                        .contentType(MediaType.APPLICATION_JSON).content(json(Map.of(
                                "name", "Survivor Pushup", "description", "Keep", "muscleGroup", "Chest",
                                "difficulty", "INTERMEDIO", "durationMinutes", 8))))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long survivorExerciseId = objectMapper.readTree(survivorExerciseJson).get("id").asLong();

        mockMvc.perform(delete("/api/users/me").header("Authorization", deletedBearer))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/users/{id}", deletedId).header("Authorization", survivorBearer))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/exercises/{id}", deletedExerciseId).header("Authorization", survivorBearer))
                .andExpect(status().isNotFound());
        mockMvc.perform(get("/api/exercises/{id}", survivorExerciseId).header("Authorization", survivorBearer))
                .andExpect(status().isOk());
        mockMvc.perform(delete("/api/users/{id}", deletedId).header("Authorization", survivorBearer))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminCanListAndDeleteAnotherUserButCannotDeleteItself() throws Exception {
        String adminEmail = "admin-test@fitbook.test";
        String targetEmail = "admin-target@fitbook.test";

        User admin = new User("Admin Test", adminEmail, passwordEncoder.encode("FitbookAdmin#2026"));
        admin.setRoles(new HashSet<>(Set.of(roleRepository.findByName(RoleEnum.ROLE_ADMIN).orElseThrow())));
        admin = userRepository.save(admin);

        mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("name", "Target Test", "email", targetEmail,
                                "password", "FitbookTarget#2026"))))
                .andExpect(status().isCreated());

        String login = mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("email", adminEmail, "password", "FitbookAdmin#2026"))))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        String bearer = "Bearer " + objectMapper.readTree(login).get("accessToken").asText();

        mockMvc.perform(get("/api/users").header("Authorization", bearer))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/users/{id}", admin.getId()).header("Authorization", bearer))
                .andExpect(status().isForbidden());

        User target = userRepository.findByEmail(targetEmail).orElseThrow();
        mockMvc.perform(delete("/api/users/{id}", target.getId()).header("Authorization", bearer))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/users/{id}", target.getId()).header("Authorization", bearer))
                .andExpect(status().isNotFound());
    }

    @Test
    void sportsServicesAndReservationsEnforceRolesOwnershipAndCapacity() throws Exception {
        String clientOne = registerAndLogin("sports-one@fitbook.test", "Sports One");
        String clientTwoEmail = "sports-two@fitbook.test";
        String clientTwo = registerAndLogin(clientTwoEmail, "Sports Two");
        String adminEmail = "sports-admin@fitbook.test";
        User admin = new User("Sports Admin", adminEmail, passwordEncoder.encode("FitbookAdmin#2026"));
        admin.setRoles(new HashSet<>(Set.of(roleRepository.findByName(RoleEnum.ROLE_ADMIN).orElseThrow())));
        userRepository.save(admin);
        String adminBearer = login(adminEmail, "FitbookAdmin#2026");

        mockMvc.perform(get("/api/servicios"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(post("/api/servicios").header("Authorization", clientOne)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(servicePayload("Unauthorized Service", 2))))
                .andExpect(status().isForbidden());

        String serviceJson = mockMvc.perform(post("/api/servicios").header("Authorization", adminBearer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(servicePayload("Sports Service", 2))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.capacidad").value(2))
                .andExpect(jsonPath("$.cuposDisponibles").value(2))
                .andReturn().getResponse().getContentAsString();
        long serviceId = objectMapper.readTree(serviceJson).get("id").asLong();

        mockMvc.perform(get("/api/servicios").header("Authorization", clientOne))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == " + serviceId + ")].reservados").value(0));
        mockMvc.perform(put("/api/servicios/{id}", serviceId).header("Authorization", clientOne)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(servicePayload("Changed", 2))))
                .andExpect(status().isForbidden());

        String reservationOneJson = mockMvc.perform(post("/api/reservas").header("Authorization", clientOne)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("servicioId", serviceId))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long reservationOneId = objectMapper.readTree(reservationOneJson).get("id").asLong();
        mockMvc.perform(post("/api/reservas").header("Authorization", clientOne)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("servicioId", serviceId))))
                .andExpect(status().isConflict());
        mockMvc.perform(delete("/api/reservas/{id}", reservationOneId).header("Authorization", clientTwo))
                .andExpect(status().isForbidden());
        mockMvc.perform(delete("/api/servicios/{id}", serviceId).header("Authorization", adminBearer))
                .andExpect(status().isConflict());

        String reservationTwoJson = mockMvc.perform(post("/api/reservas").header("Authorization", clientTwo)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("servicioId", serviceId))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long reservationTwoId = objectMapper.readTree(reservationTwoJson).get("id").asLong();

        mockMvc.perform(put("/api/servicios/{id}", serviceId).header("Authorization", adminBearer)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(servicePayload("Sports Service", 1))))
                .andExpect(status().isConflict());
        mockMvc.perform(post("/api/reservas").header("Authorization", clientOne)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("servicioId", serviceId))))
                .andExpect(status().isConflict());

        mockMvc.perform(delete("/api/users/me").header("Authorization", clientOne))
                .andExpect(status().isConflict());
        mockMvc.perform(get("/api/reservas").header("Authorization", clientOne))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].usuarioEmail").value("sports-one@fitbook.test"));
        mockMvc.perform(get("/api/reservas").header("Authorization", adminBearer))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/reservas/{id}", reservationOneId).header("Authorization", clientOne))
                .andExpect(status().isNoContent());
        String clientThree = registerAndLogin("sports-three@fitbook.test", "Sports Three");
        String reservationThreeJson = mockMvc.perform(post("/api/reservas").header("Authorization", clientThree)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("servicioId", serviceId))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        long reservationThreeId = objectMapper.readTree(reservationThreeJson).get("id").asLong();
        mockMvc.perform(delete("/api/reservas/{id}", reservationTwoId).header("Authorization", clientTwo))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/servicios").header("Authorization", clientTwo))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id == " + serviceId + ")].cuposDisponibles").value(1));
        mockMvc.perform(delete("/api/reservas/{id}", reservationThreeId).header("Authorization", clientThree))
                .andExpect(status().isNoContent());
        mockMvc.perform(delete("/api/servicios/{id}", serviceId).header("Authorization", adminBearer))
                .andExpect(status().isNoContent());
    }

    @Test
    void publicRegistrationCannotAssignAdministrativeRole() throws Exception {
        String email = "public-role-test@fitbook.test";
        mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("name", "Public User", "email", email,
                                "password", "FitbookTest#2026", "roles", new String[]{"ROLE_ADMIN"}))))
                .andExpect(status().isCreated());
        String bearer = login(email, "FitbookTest#2026");
        mockMvc.perform(get("/api/users/me").header("Authorization", bearer))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.roles.length()").value(1))
                .andExpect(jsonPath("$.roles[0]").value("ROLE_CLIENTE"));
    }

    private String registerAndLogin(String email, String name) throws Exception {
        mockMvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("name", name, "email", email, "password", "FitbookTest#2026"))))
                .andExpect(status().isCreated());
        return login(email, "FitbookTest#2026");
    }

    private String login(String email, String password) throws Exception {
        String response = mockMvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("email", email, "password", password))))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return "Bearer " + objectMapper.readTree(response).get("accessToken").asText();
    }

    private Map<String, Object> servicePayload(String nombre, int capacidad) {
        return Map.of("nombre", nombre, "descripcion", "Descripción de prueba", "instructor", "Instructor",
                "horario", "Lunes 18:00", "capacidad", capacidad, "precio", 20.00);
    }

    private String json(Object value) throws Exception { return objectMapper.writeValueAsString(value); }
}
