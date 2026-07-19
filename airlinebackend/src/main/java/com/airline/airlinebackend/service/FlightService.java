package com.airline.airlinebackend.service;

import com.airline.airlinebackend.dto.FlightRequest;
import com.airline.airlinebackend.dto.FlightResponse;
import com.airline.airlinebackend.entity.Flight;
import com.airline.airlinebackend.entity.Seat;
import com.airline.airlinebackend.repository.FlightRepository;
import com.airline.airlinebackend.repository.SeatRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FlightService {

    private final FlightRepository flightRepository;
    private final SeatRepository seatRepository;

    public FlightResponse addFlight(FlightRequest request) {
        if (flightRepository.existsByFlightNumber(request.getFlightNumber())) {
            throw new RuntimeException("Flight number already exists");
        }

        Flight flight = new Flight();
        flight.setFlightNumber(request.getFlightNumber());
        flight.setAirlineName(request.getAirlineName());
        flight.setSource(request.getSource());
        flight.setDestination(request.getDestination());
        flight.setDepartureTime(request.getDepartureTime());
        flight.setArrivalTime(request.getArrivalTime());
        flight.setPrice(request.getPrice());
        flight.setTotalSeats(request.getTotalSeats());

        Flight savedFlight = flightRepository.save(flight);

        generateSeatsForFlight(savedFlight);

        return mapToResponse(savedFlight);
    }

    private void generateSeatsForFlight(Flight flight) {
        int totalSeats = flight.getTotalSeats();
        int seatsPerRow = 6; // e.g., A-F like real flights
        char[] letters = {'A', 'B', 'C', 'D', 'E', 'F'};

        for (int i = 0; i < totalSeats; i++) {
            int row = (i / seatsPerRow) + 1;
            char letter = letters[i % seatsPerRow];
            String seatNumber = row + String.valueOf(letter);

            Seat seat = new Seat();
            seat.setFlight(flight);
            seat.setSeatNumber(seatNumber);
            // First 20% of seats are Business class, rest Economy
            seat.setSeatClass(i < totalSeats * 0.2 ? Seat.SeatClass.BUSINESS : Seat.SeatClass.ECONOMY);
            seat.setIsBooked(false);

            seatRepository.save(seat);
        }
    }

    public List<FlightResponse> getAllFlights() {
        return flightRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

   public List<FlightResponse> searchFlights(String source, String destination, java.time.LocalDate date) {
    java.time.LocalDateTime now = java.time.LocalDateTime.now();

    if (date != null) {
        java.time.LocalDateTime startOfDay = date.atStartOfDay();
        java.time.LocalDateTime endOfDay = date.atTime(23, 59, 59);
        if (startOfDay.isBefore(now)) startOfDay = now;
        return flightRepository.findBySourceAndDestinationAndDepartureTimeBetween(source, destination, startOfDay, endOfDay).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }
    return flightRepository.findBySourceAndDestinationAndDepartureTimeAfter(source, destination, now).stream()
            .map(this::mapToResponse)
            .collect(Collectors.toList());
}

    public FlightResponse updateFlight(Long flightId, FlightRequest request) {
        Flight flight = flightRepository.findById(flightId)
                .orElseThrow(() -> new RuntimeException("Flight not found"));

        flight.setAirlineName(request.getAirlineName());
        flight.setSource(request.getSource());
        flight.setDestination(request.getDestination());
        flight.setDepartureTime(request.getDepartureTime());
        flight.setArrivalTime(request.getArrivalTime());
        flight.setPrice(request.getPrice());

        Flight updated = flightRepository.save(flight);
        return mapToResponse(updated);
    }

    public void deleteFlight(Long flightId) {
        if (!flightRepository.existsById(flightId)) {
            throw new RuntimeException("Flight not found");
        }
        flightRepository.deleteById(flightId);
    }

    private FlightResponse mapToResponse(Flight flight) {
        long availableSeats = seatRepository.findByFlight_FlightId(flight.getFlightId())
                .stream()
                .filter(seat -> !seat.getIsBooked())
                .count();

        return new FlightResponse(
                flight.getFlightId(),
                flight.getFlightNumber(),
                flight.getAirlineName(),
                flight.getSource(),
                flight.getDestination(),
                flight.getDepartureTime(),
                flight.getArrivalTime(),
                flight.getPrice(),
                flight.getTotalSeats(),
                (int) availableSeats
        );
    }
}