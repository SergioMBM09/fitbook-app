package com.fitbook.backend;

import com.fitbook.backend.models.Usuario;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:4200")
public class AdminController {

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> obtenerEstadisticas() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsuarios", 15);
        stats.put("totalReservas", 42);
        stats.put("clasesActivas", 6);
        
        return ResponseEntity.ok(stats);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Usuario loginRequest) {
        if ("admin@fitbook.com".equals(loginRequest.getEmail()) && "123456".equals(loginRequest.getPassword())) {
            Usuario u = new Usuario();
            u.setEmail("admin@fitbook.com");
            u.setRol("ADMIN");
            return ResponseEntity.ok(u);
        } else if ("cliente@fitbook.com".equals(loginRequest.getEmail()) && "123456".equals(loginRequest.getPassword())) {
            Usuario u = new Usuario();
            u.setEmail("cliente@fitbook.com");
            u.setRol("CLIENTE");
            return ResponseEntity.ok(u);
        }
        return ResponseEntity.status(401).body("Credenciales incorrectas");
    }
}