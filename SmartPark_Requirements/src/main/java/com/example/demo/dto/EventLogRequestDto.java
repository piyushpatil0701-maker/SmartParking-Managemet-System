package com.example.demo.dto;

import ch.qos.logback.core.spi.ConfigurationEvent.EventType;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class EventLogRequestDto {

	private Long bookingId;

	@NotNull(message = "Slot ID is required")
	private Long slotId;

	@NotNull(message = "Event type is required")
	private EventType event;

	private Long actorId;

	private String details;
}
