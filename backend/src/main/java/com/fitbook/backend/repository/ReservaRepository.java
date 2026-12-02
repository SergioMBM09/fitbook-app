package com.fitbook.backend.repository;

import com.fitbook.backend.model.Reserva;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ReservaRepository extends JpaRepository<Reserva, Long> {
    @Query("select r from Reserva r join fetch r.servicio where r.usuario.email = :email order by r.creadaEn desc")
    List<Reserva> findMine(String email);

    @Query("select r from Reserva r join fetch r.servicio join fetch r.usuario order by r.creadaEn desc")
    List<Reserva> findAllWithDetails();

    boolean existsByUsuarioIdAndServicioId(Long usuarioId, Long servicioId);
    boolean existsByUsuarioId(Long usuarioId);
    long countByServicioId(Long servicioId);
}
