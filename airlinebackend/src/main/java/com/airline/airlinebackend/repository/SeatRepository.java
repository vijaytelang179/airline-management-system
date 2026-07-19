package com.airline.airlinebackend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.airline.airlinebackend.entity.Seat;

public interface SeatRepository extends JpaRepository<Seat, Long> {

    List<Seat> findByFlight_FlightIdAndIsBookedFalse(Long flightId);

    List<Seat> findByFlight_FlightId(Long flightId);
}