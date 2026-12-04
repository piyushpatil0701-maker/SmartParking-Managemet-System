package com.example.demo.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.BookingRequestDto;
import com.example.demo.dto.BookingResponseDto;
import com.example.demo.service.BookingService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BookingResponseDto createBooking(
            @Valid @RequestBody BookingRequestDto dto) {

        return bookingService.createBooking(dto);
    }

    @GetMapping
    public List<BookingResponseDto> getAllBookings() {

        return bookingService.getAllBookings();
    }

    @GetMapping("/{id}")
    public BookingResponseDto getBookingById(
            @PathVariable Long id) {

        return bookingService.getBookingById(id);
    }
    
    @PutMapping("/{id}/extend")
    public ResponseEntity<BookingResponseDto> updateBookingFields(
            @PathVariable Long id,
            @RequestBody Map<String, Object> updates) {

        return ResponseEntity.ok(
                bookingService.updateBookingFields(id, updates)
        );
    }

    @PatchMapping("/{id}/cancel")
    public BookingResponseDto cancelBooking(
            @PathVariable Long id) {

        return bookingService.cancelBooking(id);
    }

    @PatchMapping("/{id}/check-in")
    public BookingResponseDto checkIn(
            @PathVariable Long id) {

        return bookingService.checkIn(id);
    }

    @PatchMapping("/{id}/check-out")
    public BookingResponseDto checkOut(
            @PathVariable Long id) {

        return bookingService.checkOut(id);
    }
}