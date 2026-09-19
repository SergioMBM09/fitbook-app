package com.fitbook.backend.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.fitbook.backend.model.Activity;
import com.fitbook.backend.model.Booking;
import com.fitbook.backend.model.User;
import com.fitbook.backend.repository.ActivityRepository;
import com.fitbook.backend.repository.BookingRepository;
import com.fitbook.backend.repository.UserRepository;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final ActivityRepository activityRepository;
    private final UserRepository userRepository;

    public BookingService(BookingRepository bookingRepository, ActivityRepository activityRepository,
            UserRepository userRepository) {
        this.bookingRepository = bookingRepository;
        this.activityRepository = activityRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public String createBooking(Long userId, Long activityId) {
        Activity activity = activityRepository.findById(activityId)
                .orElseThrow(() -> new RuntimeException("Actividad no encontrada"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        if (activity.getCurrentBookings() >= activity.getMaxCapacity()) {
            throw new RuntimeException("La clase ha alcanzado su cupo máximo.");
        }

        if (bookingRepository.existsByUserIdAndActivityIdAndStatus(userId, activityId, "ACTIVE")) {
            throw new RuntimeException("Ya tienes una reserva activa para esta clase.");
        }

        Booking booking = new Booking();
        booking.setUser(user);
        booking.setActivity(activity);
        bookingRepository.save(booking);

        activity.setCurrentBookings(activity.getCurrentBookings() + 1);
        activityRepository.save(activity); // Se guarda con el nuevo cupo

        return "Reserva creada exitosamente.";
    }

    @Transactional
    public String cancelBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Reserva no encontrada"));

        if ("CANCELLED".equals(booking.getStatus())) {
            throw new RuntimeException("La reserva ya estaba cancelada.");
        }

        booking.setStatus("CANCELLED");
        bookingRepository.save(booking);

        Activity activity = booking.getActivity();
        activity.setCurrentBookings(activity.getCurrentBookings() - 1);
        activityRepository.save(activity);

        return "Reserva cancelada exitosamente.";
    }
}