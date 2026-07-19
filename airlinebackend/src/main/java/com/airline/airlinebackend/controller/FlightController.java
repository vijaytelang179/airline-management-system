package com.airline.airlinebackend.controller;

import com.airline.airlinebackend.dto.FlightRequest;
import com.airline.airlinebackend.dto.FlightResponse;
import com.airline.airlinebackend.service.FlightService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/flights")
@RequiredArgsConstructor
public class FlightController {

    private final FlightService flightService;

    // Public endpoints
    @GetMapping
    public ResponseEntity<List<FlightResponse>> getAllFlights() {
        return ResponseEntity.ok(flightService.getAllFlights());
    }

    @GetMapping("/search")
public ResponseEntity<List<FlightResponse>> searchFlights(
        @RequestParam String source,
        @RequestParam String destination,
        @RequestParam(required = false) String date) {
    java.time.LocalDate parsedDate = (date != null && !date.isEmpty())
            ? java.time.LocalDate.parse(date)
            : null;
    return ResponseEntity.ok(flightService.searchFlights(source, destination, parsedDate));
}

    // Admin-only endpoints
    @PostMapping("/admin/add")
    public ResponseEntity<FlightResponse> addFlight(@Valid @RequestBody FlightRequest request) {
        return ResponseEntity.ok(flightService.addFlight(request));
    }

    @PutMapping("/admin/update/{flightId}")
    public ResponseEntity<FlightResponse> updateFlight(
            @PathVariable Long flightId,
            @Valid @RequestBody FlightRequest request) {
        return ResponseEntity.ok(flightService.updateFlight(flightId, request));
    }

    @DeleteMapping("/admin/delete/{flightId}")
    public ResponseEntity<String> deleteFlight(@PathVariable Long flightId) {
        flightService.deleteFlight(flightId);
        return ResponseEntity.ok("Flight deleted successfully");
    }
}