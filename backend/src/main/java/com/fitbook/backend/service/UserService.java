package com.fitbook.backend.service;

import com.fitbook.backend.dto.UserUpdateDto;
import com.fitbook.backend.model.User;
import com.fitbook.backend.model.RoleEnum;
import com.fitbook.backend.repository.UserRepository;
import com.fitbook.backend.repository.ExerciseRepository;
import com.fitbook.backend.repository.RoutineRepository;
import com.fitbook.backend.repository.ReservaRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class UserService {
    private final UserRepository userRepository;
    private final ExerciseRepository exerciseRepository;
    private final RoutineRepository routineRepository;
    private final ReservaRepository reservaRepository;

    public UserService(UserRepository userRepository,
                       ExerciseRepository exerciseRepository,
                       RoutineRepository routineRepository,
                       ReservaRepository reservaRepository) {
        this.userRepository = userRepository;
        this.exerciseRepository = exerciseRepository;
        this.routineRepository = routineRepository;
        this.reservaRepository = reservaRepository;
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

    public User findByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));
    }

    public User updateCurrent(String email, UserUpdateDto dto) {
        return update(findByEmail(email).getId(), dto);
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
        deleteOwnedData(user);
    }

    @Transactional
    public void deleteByEmail(String email) {
        User user = findByEmail(email);
        deleteOwnedData(user);
    }

    private void deleteOwnedData(User user) {
        if (reservaRepository.existsByUsuarioId(user.getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "No se puede eliminar una cuenta con reservas; cancela las reservas primero");
        }
        var routines = routineRepository.findAllByOwnerEmail(user.getEmail());
        for (var routine : routines) {
            routine.getExercises().clear();
        }
        if (!routines.isEmpty()) {
            routineRepository.saveAllAndFlush(routines);
            routineRepository.deleteAll(routines);
            routineRepository.flush();
        }

        var exercises = exerciseRepository.findAllByOwnerEmail(user.getEmail());
        if (!exercises.isEmpty()) {
            exerciseRepository.deleteAll(exercises);
            exerciseRepository.flush();
        }

        user.getRoles().clear();
        userRepository.saveAndFlush(user);
        userRepository.delete(user);
        userRepository.flush();
    }
}
