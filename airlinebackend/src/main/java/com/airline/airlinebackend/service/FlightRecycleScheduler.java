package com.airline.airlinebackend.service;

import com.airline.airlinebackend.entity.Booking;
import com.airline.airlinebackend.entity.Flight;
import com.airline.airlinebackend.repository.BookingRepository;
import com.airline.airlinebackend.repository.FlightRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FlightRecycleScheduler {

    private final FlightRepository flightRepository;
    private final BookingRepository bookingRepository;

    @PostConstruct
    public void onStartup() {
        recycleExpiredFlights();
    }

    @Scheduled(fixedRate = 3600000) // every 1 hour
    public void recycleExpiredFlights() {
        LocalDateTime now = LocalDateTime.now();
        List<Flight> allFlights = flightRepository.findAll();

        for (Flight flight : allFlights) {
            if (flight.getDepartureTime().isAfter(now)) continue;

            List<Booking> bookings = bookingRepository.findByFlight_FlightId(flight.getFlightId());
            boolean hasConfirmedBooking = bookings.stream()
                    .anyMatch(b -> b.getBookingStatus() == Booking.BookingStatus.CONFIRMED);

            if (hasConfirmedBooking) continue; // leave as historical record

            // Push forward in 10-day increments until it's in the future
            while (!flight.getDepartureTime().isAfter(now)) {
                flight.setDepartureTime(flight.getDepartureTime().plusDays(10));
                flight.setArrivalTime(flight.getArrivalTime().plusDays(10));
            }
            flightRepository.save(flight);
        }
    }
}