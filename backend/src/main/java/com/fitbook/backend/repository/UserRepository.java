package com.fitbook.backend.repository;

import com.fitbook.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.List;

import com.fitbook.backend.model.RoleEnum;
import org.springframework.data.jpa.repository.Query;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);

    Boolean existsByEmail(String email);

    @Query("select distinct u from User u join u.roles r where r.name = :role")
    List<User> findAllByRole(RoleEnum role);
}