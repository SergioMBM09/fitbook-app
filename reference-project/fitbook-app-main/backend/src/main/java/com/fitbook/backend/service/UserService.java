package com.fitbook.backend.service;

import com.fitbook.backend.dto.UserUpdateDto;
import com.fitbook.backend.model.RoleEnum;
import com.fitbook.backend.model.User;
import com.fitbook.backend.repository.ReservaRepository;
import com.fitbook.backend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final ReservaRepository reservas;

    public UserService(UserRepository userRepository, ReservaRepository reservas) {
        this.userRepository = userRepository;
        this.reservas = reservas;
    }

    public List<User> findAll() {
        return userRepository.findAll();
    }

    public List<User> findAllByRole(RoleEnum role) {
        return userRepository.findAllByRole(role);
    }

    public User findById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));
    }

    public User update(Long id, UserUpdateDto dto) {
        User user = findById(id);
        String email = dto.getEmail().trim().toLowerCase();
        userRepository.findByEmail(email).filter(other -> !other.getId().equals(id))
                .ifPresent(other -> {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "El email ya está registrado");
                });
        user.setName(dto.getName().trim());
        user.setEmail(email);
        return userRepository.save(user);
    }

    @Transactional
    public void delete(Long id) {
        User user = findById(id);
        reservas.deleteByUsuarioId(id);
        userRepository.delete(user);
    }
}
