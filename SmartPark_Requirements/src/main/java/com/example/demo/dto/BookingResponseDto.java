package com.example.demo.dto;

import java.math.BigDecimal;
import java.time.Instant;

import com.example.demo.enums.BookingStatus;
import com.example.demo.enums.PaymentStatus;

import lombok.Data;

@Data
public class BookingResponseDto {

	private Long id;
    private String bookingCode;

    private Long slotId;
    private String slotCode;

    private Long vehicleId;
    private String plateNumber;

    private Long userId;
    private String userName;

    private Instant startTime;
    private Instant endTime;

    private BookingStatus status;

    private BigDecimal quotedPrice;
    private Instant checkedInAt;
    private Instant checkedOutAt;
    private BigDecimal finalAmount;
    private BigDecimal penaltyAmount;

    private PaymentStatus paymentStatus;
    
}
