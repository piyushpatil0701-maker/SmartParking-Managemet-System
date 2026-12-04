package com.example.demo.exceptions;

import java.time.Instant;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

	// Business Exception
    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<Map<String, Object>> handleBusinessException(
            BusinessException ex) {

        return buildResponse(HttpStatus.BAD_REQUEST, ex.getMessage());
    }

    // Resource Not Found Exception
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleResourceNotFoundException(
            ResourceNotFoundException ex) {

        return buildResponse(HttpStatus.NOT_FOUND, ex.getMessage());
    }

    // Slot Conflict Exception
    @ExceptionHandler(SlotConflictException.class)
    public ResponseEntity<Map<String, Object>> handleSlotConflictException(
            SlotConflictException ex) {

        return buildResponse(HttpStatus.CONFLICT, ex.getMessage());
    }

    // Resource Already Exists Exception
//    @ExceptionHandler(ResourceAlreadyExistsException.class)
//    public ResponseEntity<Map<String, Object>> handleResourceAlreadyExistsException(
//            ResourceAlreadyExistsException ex) {
//
//        return buildResponse(HttpStatus.CONFLICT, ex.getMessage());
//    }

    // Bad Request Exception
    @ExceptionHandler(BadRequestException.class)
    public ResponseEntity<Map<String, Object>> handleBadRequestException(
            BadRequestException ex) {

        return buildResponse(HttpStatus.BAD_REQUEST, ex.getMessage());
    }

    // Invalid Booking State Exception
//    @ExceptionHandler(InvalidBookingStateException.class)
//    public ResponseEntity<Map<String, Object>> handleInvalidBookingStateException(
//            InvalidBookingStateException ex) {
//
//        return buildResponse(HttpStatus.CONFLICT, ex.getMessage());
//    }

    // Common response method
    private ResponseEntity<Map<String, Object>> buildResponse(
            HttpStatus status, String message) {

        Map<String, Object> response = Map.of(
                "timestamp", Instant.now(),
                "status", status.value(),
                "message", message
        );

        return new ResponseEntity<>(response, status);
    }
}
