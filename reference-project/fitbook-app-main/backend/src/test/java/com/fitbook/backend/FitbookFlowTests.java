package com.fitbook.backend;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class FitbookFlowTests {

    private static final String SERVICIO = "{\"nombre\":\"Yoga\",\"descripcion\":\"Clase\",\"instructor\":\"Ana Ruiz\",\"horario\":\"Lun 7:00 pm\",\"capacidad\":1,\"precio\":25.5}";

    @Autowired
    MockMvc mvc;

    private void register(String email) throws Exception {
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Test\",\"email\":\"" + email + "\",\"password\":\"Clave12345\"}"))
                .andExpect(status().isCreated());
    }

    private String token(String email, String password) throws Exception {
        String body = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return "Bearer " + JsonPath.<String>read(body, "$.accessToken");
    }

    @Test
    void credencialesInvalidasDevuelven401Json() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"nadie@fitbook.test\",\"password\":\"incorrecta\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Credenciales inválidas"));
    }

    @Test
    void rutasProtegidasYRoles() throws Exception {
        register("rol@fitbook.test");
        String cliente = token("rol@fitbook.test", "Clave12345");

        mvc.perform(get("/api/servicios")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/users").header("Authorization", cliente)).andExpect(status().isForbidden());
        mvc.perform(post("/api/servicios").header("Authorization", cliente)
                        .contentType(MediaType.APPLICATION_JSON).content(SERVICIO))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/servicios").header("Authorization", cliente)).andExpect(status().isOk());
    }

    @Test
    void adminGestionaServiciosYValidaDatos() throws Exception {
        String admin = token("admin@fitbook.test", "Admin12345");

        mvc.perform(post("/api/servicios").header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON).content(SERVICIO))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.instructor").value("Ana Ruiz"))
                .andExpect(jsonPath("$.horario").value("Lun 7:00 pm"));

        mvc.perform(post("/api/servicios").header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"\",\"capacidad\":0,\"precio\":10}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void flujoDeReservas() throws Exception {
        register("ana@fitbook.test");
        register("beto@fitbook.test");
        String admin = token("admin@fitbook.test", "Admin12345");
        String ana = token("ana@fitbook.test", "Clave12345");
        String beto = token("beto@fitbook.test", "Clave12345");

        String servicio = mvc.perform(post("/api/servicios").header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON).content(SERVICIO))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long servicioId = JsonPath.<Number>read(servicio, "$.id").longValue();
        String reservaJson = "{\"servicioId\":" + servicioId + "}";

        String reserva = mvc.perform(post("/api/reservas").header("Authorization", ana)
                        .contentType(MediaType.APPLICATION_JSON).content(reservaJson))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long reservaId = JsonPath.<Number>read(reserva, "$.id").longValue();

        // Duplicada y sin cupos
        mvc.perform(post("/api/reservas").header("Authorization", ana)
                .contentType(MediaType.APPLICATION_JSON).content(reservaJson)).andExpect(status().isConflict());
        mvc.perform(post("/api/reservas").header("Authorization", beto)
                .contentType(MediaType.APPLICATION_JSON).content(reservaJson)).andExpect(status().isConflict());

        // Solo el dueño puede cancelar
        mvc.perform(delete("/api/reservas/" + reservaId).header("Authorization", beto))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/reservas").header("Authorization", ana))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(1));
        mvc.perform(delete("/api/reservas/" + reservaId).header("Authorization", ana))
                .andExpect(status().isNoContent());
    }
}
