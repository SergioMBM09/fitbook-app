package com.fitbook.backend.model;

import jakarta.persistence.*;

@Entity
@Table(name = "roles")
public class Role {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(length = 20, nullable = false, unique = true)
    private RoleEnum name;

    public Role() {}
    public Role(RoleEnum name) { this.name = name; }

    public Long getId() { return id; }
    public RoleEnum getName() { return name; }
    public void setName(RoleEnum name) { this.name = name; }
}