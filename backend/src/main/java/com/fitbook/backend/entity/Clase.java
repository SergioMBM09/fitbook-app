package com.fitbook.backend.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "clases")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Clase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nombre;

    private String descripcion;

    @Column(nullable = false)
    private Integer capacidadMaxima;

    private String estado;

    @ManyToOne
    @JoinColumn(name = "entrenador_id")
    private Entrenador entrenador;
}