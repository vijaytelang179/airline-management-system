package com.airline.airlinebackend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@EnableScheduling

@SpringBootApplication
public class AirlinebackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(AirlinebackendApplication.class, args);
	}

}
