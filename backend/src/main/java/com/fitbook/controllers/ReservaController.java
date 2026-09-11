package com.fitbook.controllers;

import com.fitbook.backend.models.Reserva;
import com.fitbook.repositories.ReservaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reservas")
@CrossOrigin(origins = "*")
public class ReservaController {

    @Autowired
    private ReservaRepository reservaRepository;


    @GetMapping("/usuario/{usuarioId}")
    public List<Reserva> consultarHistorial(@PathVariable Long usuarioId) {
        return reservaRepository.findByUsuarioId(usuarioId);
    }

    @PostMapping
    public Reserva crearReserva(@RequestBody Reserva reserva) {
        reserva.setEstado("Confirmada"); 
        return reservaRepository.save(reserva);
    }

   
    @PutMapping("/{id}/cancelar")
    public ResponseEntity<Reserva> cancelarReserva(@PathVariable Long id) {
        return reservaRepository.findById(id)
                .map(reserva -> {
                    reserva.setEstado("Cancelada");
                    return ResponseEntity.ok(reservaRepository.save(reserva));
                }).orElseGet(() -> ResponseEntity.notFound().build());
    }
}