package com.example.demo.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.example.demo.dto.EventLogResponseDto;
import com.example.demo.service.EventLogService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/event-logs")
@RequiredArgsConstructor
public class EventLogController {

    private final EventLogService eventLogService;

    @GetMapping
    public List<EventLogResponseDto> getAllEventLogs() {

        return eventLogService.getAllEventLogs();
    }

    @GetMapping("/{id}")
    public EventLogResponseDto getEventLogById(
            @PathVariable Long id) {

        return eventLogService.getEventLogById(id);
    }

    @GetMapping("/booking/{bookingId}")
    public List<EventLogResponseDto> getEventLogsByBookingId(
            @PathVariable Long bookingId) {

        return eventLogService.getEventLogsByBookingId(bookingId);
    }

    @GetMapping("/slot/{slotId}")
    public List<EventLogResponseDto> getEventLogsBySlotId(
            @PathVariable Long slotId) {

        return eventLogService.getEventLogsBySlotId(slotId);
    }
}