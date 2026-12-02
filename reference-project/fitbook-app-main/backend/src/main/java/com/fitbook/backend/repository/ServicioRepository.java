package com.fitbook.backend.repository;

import com.fitbook.backend.model.Servicio;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface ServicioRepository extends JpaRepository<Servicio, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from Servicio s where s.id = :id")
    Optional<Servicio> findForUpdate(Long id);
}
