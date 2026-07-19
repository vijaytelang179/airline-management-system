package com.airline.airlinebackend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class BookingResponse {

    private Long bookingId;
    private String flightNumber;
    private String airlineName;
    private String source;
    private String destination;
    private LocalDateTime departureTime;
    private LocalDateTime arrivalTime;
    private String bookingStatus;
    private LocalDateTime bookingDate;
    private BigDecimal totalPrice;
    private List<PassengerDetail> passengers;

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class PassengerDetail {
        private String name;
        private Integer age;
        private String seatNumber;
        private String seatClass;
    }
}