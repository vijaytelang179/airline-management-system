package com.airline.airlinebackend.service;

import com.airline.airlinebackend.dto.BookingRequest;
import com.airline.airlinebackend.dto.BookingResponse;
import com.airline.airlinebackend.entity.*;
import com.airline.airlinebackend.repository.BookingRepository;
import com.airline.airlinebackend.repository.SeatRepository;
import com.airline.airlinebackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final SeatRepository seatRepository;
    private final UserRepository userRepository;

    @Transactional
    public BookingResponse createBooking(String userEmail, BookingRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Booking booking = new Booking();
        booking.setUser(user);
        booking.setBookingStatus(Booking.BookingStatus.CONFIRMED);

        BigDecimal totalPrice = BigDecimal.ZERO;
        Flight flight = null;

        for (BookingRequest.PassengerRequest pr : request.getPassengers()) {
            Seat seat = seatRepository.findById(pr.getSeatId())
                    .orElseThrow(() -> new RuntimeException("Seat not found: " + pr.getSeatId()));

            if (Boolean.TRUE.equals(seat.getIsBooked())) {
                throw new RuntimeException("Seat " + seat.getSeatNumber() + " is already booked");
            }

            if (!seat.getFlight().getFlightId().equals(request.getFlightId())) {
                throw new RuntimeException("Seat " + seat.getSeatNumber() + " does not belong to the specified flight");
            }

            flight = seat.getFlight();

            seat.setIsBooked(true);
            seatRepository.save(seat);

            BigDecimal seatPrice = seat.getSeatClass() == Seat.SeatClass.BUSINESS
                    ? flight.getPrice().multiply(BigDecimal.valueOf(1.5))
                    : flight.getPrice();
            totalPrice = totalPrice.add(seatPrice);

            Passenger passenger = new Passenger();
            passenger.setBooking(booking);
            passenger.setSeat(seat);
            passenger.setName(pr.getName());
            passenger.setAge(pr.getAge());

            booking.getPassengers().add(passenger);
        }

        booking.setFlight(flight);
        booking.setTotalPrice(totalPrice);

        Booking saved = bookingRepository.save(booking);
        return mapToResponse(saved);
    }

    public List<BookingResponse> getUserBookings(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return bookingRepository.findByUser_UserId(user.getUserId()).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public BookingResponse cancelBooking(String userEmail, Long bookingId) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (!booking.getUser().getUserId().equals(user.getUserId())) {
            throw new RuntimeException("You are not authorized to cancel this booking");
        }

        if (booking.getBookingStatus() == Booking.BookingStatus.CANCELLED) {
            throw new RuntimeException("Booking is already cancelled");
        }

        booking.setBookingStatus(Booking.BookingStatus.CANCELLED);
        bookingRepository.save(booking);

        for (Passenger passenger : booking.getPassengers()) {
            Seat seat = passenger.getSeat();
            seat.setIsBooked(false);
            seatRepository.save(seat);
        }

        return mapToResponse(booking);
    }

    private BookingResponse mapToResponse(Booking booking) {
        List<BookingResponse.PassengerDetail> passengerDetails = booking.getPassengers().stream()
                .map(p -> new BookingResponse.PassengerDetail(
                        p.getName(),
                        p.getAge(),
                        p.getSeat().getSeatNumber(),
                        p.getSeat().getSeatClass().name()
                ))
                .collect(Collectors.toList());

        return new BookingResponse(
                booking.getBookingId(),
                booking.getFlight().getFlightNumber(),
                booking.getFlight().getAirlineName(),
                booking.getFlight().getSource(),
                booking.getFlight().getDestination(),
                booking.getFlight().getDepartureTime(),
                booking.getFlight().getArrivalTime(),
                booking.getBookingStatus().name(),
                booking.getBookingDate(),
                booking.getTotalPrice(),
                passengerDetails
        );
    }
}