package com.fitbook.repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.fitbook.backend.models.Servicio;

public interface ServicioRepository extends JpaRepository<Servicio, Long> {
}