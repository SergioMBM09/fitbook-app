package com.fitbook.backend.service;

import com.fitbook.backend.model.Role;
import com.fitbook.backend.model.RoleEnum;
import com.fitbook.backend.model.User;
import com.fitbook.backend.repository.RoleRepository;
import com.fitbook.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class RoleDataInitializer {

    @Bean
    CommandLineRunner seedRoles(RoleRepository roleRepository, UserRepository userRepository,
                                PasswordEncoder passwordEncoder,
                                @Value("${app.admin-email:}") String adminEmail,
                                @Value("${app.admin-password:}") String adminPassword) {
        return args -> {
            for (RoleEnum roleName : RoleEnum.values()) {
                if (roleRepository.findByName(roleName).isEmpty()) {
                    roleRepository.save(new Role(roleName));
                }
            }
            String email = adminEmail.trim().toLowerCase();
            if (!email.isEmpty() && !adminPassword.isEmpty() && !userRepository.existsByEmail(email)) {
                User admin = new User("Administrador", email, passwordEncoder.encode(adminPassword));
                admin.getRoles().add(roleRepository.findByName(RoleEnum.ROLE_ADMIN).orElseThrow());
                userRepository.save(admin);
            }
        };
    }
}
