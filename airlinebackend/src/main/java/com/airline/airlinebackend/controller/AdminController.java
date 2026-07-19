package com.airline.airlinebackend.controller;

import com.airline.airlinebackend.dto.UserResponse;
import com.airline.airlinebackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.airline.airlinebackend.dto.AdminBookingResponse;
import com.airline.airlinebackend.repository.BookingRepository;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;
    @GetMapping("/users")
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        List<UserResponse> users = userRepository.findAll().stream()
                .map(user -> new UserResponse(
                        user.getUserId(),
                        user.getFullName(),
                        user.getEmail(),
                        user.getRole().name(),
                        user.getCreatedAt()
                ))
                .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }
    @GetMapping("/bookings")
public ResponseEntity<List<AdminBookingResponse>> getAllBookings() {
    List<AdminBookingResponse> bookings = bookingRepository.findAll().stream()
            .map(b -> new AdminBookingResponse(
                    b.getBookingId(),
                    b.getUser().getFullName(),
                    b.getUser().getEmail(),
                    b.getFlight().getFlightNumber(),
                    b.getFlight().getSource(),
                    b.getFlight().getDestination(),
                    b.getTotalPrice(),
                    b.getBookingStatus().name(),
                    b.getBookingDate()
            ))
            .collect(Collectors.toList());
    return ResponseEntity.ok(bookings);
}
}