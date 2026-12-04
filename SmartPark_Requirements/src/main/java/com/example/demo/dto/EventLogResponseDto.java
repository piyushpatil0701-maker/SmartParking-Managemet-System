package com.example.demo.dto;

import java.time.Instant;

import com.example.demo.enums.EventType;

import lombok.Data;

@Data
public class EventLogResponseDto {

	private Long id;
	private Long bookingId;
	private Long slotId;
	private String slotCode;
	private Long actorId;
	private String actorName;
	private EventType event;
	private String details;
	private Instant createdAt;
}
