package com.fitbook.repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.fitbook.backend.models.Reserva;

import java.util.List;

public interface ReservaRepository extends JpaRepository<Reserva, Long> {
    List<Reserva> findByUsuarioId(Long usuarioId);
}