package com.airline.airlinebackend.repository;

import com.airline.airlinebackend.entity.Flight;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface FlightRepository extends JpaRepository<Flight, Long> {

    List<Flight> findBySourceAndDestination(String source, String destination);

    List<Flight> findBySourceAndDestinationAndDepartureTimeAfter(String source, String destination, LocalDateTime after);

    List<Flight> findBySourceAndDestinationAndDepartureTimeBetween(
            String source, String destination, LocalDateTime start, LocalDateTime end);

    boolean existsByFlightNumber(String flightNumber);
}