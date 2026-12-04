package com.example.demo.service;

import java.util.List;

import com.example.demo.dto.EventLogResponseDto;

public interface EventLogService {

	 List<EventLogResponseDto> getAllEventLogs();

	    EventLogResponseDto getEventLogById(Long id);

	    List<EventLogResponseDto> getEventLogsByBookingId(Long bookingId);

	    List<EventLogResponseDto> getEventLogsBySlotId(Long slotId);
}
