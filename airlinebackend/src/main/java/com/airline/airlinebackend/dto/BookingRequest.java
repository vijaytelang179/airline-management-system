package com.airline.airlinebackend.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class BookingRequest {

    @NotNull(message = "Flight ID is required")
    private Long flightId;

    @NotEmpty(message = "At least one passenger is required")
    private List<@Valid PassengerRequest> passengers;

    @Data
    public static class PassengerRequest {

        @NotNull(message = "Seat ID is required")
        private Long seatId;

        @NotBlank(message = "Passenger name is required")
        private String name;

        @NotNull(message = "Passenger age is required")
        @Min(value = 1, message = "Age must be at least 1")
        private Integer age;
    }
}