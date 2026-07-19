package com.airline.airlinebackend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AdminBookingResponse {
    private Long bookingId;
    private String userName;
    private String userEmail;
    private String flightNumber;
    private String source;
    private String destination;
    private BigDecimal totalPrice;
    private String bookingStatus;
    private LocalDateTime bookingDate;
}