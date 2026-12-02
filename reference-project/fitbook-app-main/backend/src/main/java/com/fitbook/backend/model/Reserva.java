package com.fitbook.backend.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "reservas",
        uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "servicio_id"}))
public class Reserva {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private User usuario;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "servicio_id")
    private Servicio servicio;

    @Column(nullable = false)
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
