package com.airline.airlinebackend.controller;

import com.airline.airlinebackend.entity.Seat;
import com.airline.airlinebackend.repository.SeatRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/seats")
@RequiredArgsConstructor
public class SeatController {

    private final SeatRepository seatRepository;

    @GetMapping("/flight/{flightId}")
    public ResponseEntity<List<Seat>> getSeatsForFlight(@PathVariable Long flightId) {
        return ResponseEntity.ok(seatRepository.findByFlight_FlightId(flightId));
    }

    @GetMapping("/flight/{flightId}/available")
    public ResponseEntity<List<Seat>> getAvailableSeats(@PathVariable Long flightId) {
        return ResponseEntity.ok(seatRepository.findByFlight_FlightIdAndIsBookedFalse(flightId));
    }
}