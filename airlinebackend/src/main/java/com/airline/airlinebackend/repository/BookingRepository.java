package com.airline.airlinebackend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.airline.airlinebackend.entity.Booking;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByUser_UserId(Long userId);

    List<Booking> findByFlight_FlightId(Long flightId);
}