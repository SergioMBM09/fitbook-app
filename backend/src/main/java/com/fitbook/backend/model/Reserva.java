package com.fitbook.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import java.time.Instant;

@Entity
@Table(name = "reservas",
        uniqueConstraints = @UniqueConstraint(name = "uk_reserva_usuario_servicio",
                columnNames = {"user_id", "servicio_id"}))
public class Reserva {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User usuario;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "servicio_id", nullable = false)
    private Servicio servicio;

    @Column(nullable = false, updatable = false)
    private Instant creadaEn = Instant.now();

    public Reserva() {}

    public Reserva(User usuario, Servicio servicio) {
        this.usuario = usuario;
        this.servicio = servicio;
    }

    public Long getId() { return id; }
    public User getUsuario() { return usuario; }
    public Servicio getServicio() { return servicio; }
    public Instant getCreadaEn() { return creadaEn; }
}
