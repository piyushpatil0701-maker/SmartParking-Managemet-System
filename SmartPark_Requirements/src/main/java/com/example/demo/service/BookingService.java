package com.example.demo.service;

import java.util.List;
import java.util.Map;

import com.example.demo.dto.BookingRequestDto;
import com.example.demo.dto.BookingResponseDto;

public interface BookingService {

	BookingResponseDto createBooking(BookingRequestDto dto);

	List<BookingResponseDto> getAllBookings();

	BookingResponseDto getBookingById(Long id);

	BookingResponseDto cancelBooking(Long id);

	BookingResponseDto checkIn(Long id);

	BookingResponseDto checkOut(Long id);

	BookingResponseDto updateBookingFields(Long bookingId, Map<String, Object> updates);
}
