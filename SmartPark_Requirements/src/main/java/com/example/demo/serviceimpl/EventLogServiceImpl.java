package com.example.demo.serviceimpl;

import java.util.List;


import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.dto.EventLogResponseDto;
import com.example.demo.dto.Mapper;
import com.example.demo.entity.EventLog;
import com.example.demo.exceptions.ResourceNotFoundException;
import com.example.demo.repo.EventLogRepository;
import com.example.demo.service.EventLogService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class EventLogServiceImpl implements EventLogService {

    private final EventLogRepository eventLogRepository;
    private final Mapper mapper;

    @Override
    public List<EventLogResponseDto> getAllEventLogs() {

        return eventLogRepository.findAll()
                .stream()
                .map(mapper::toEventLogResponse)
                .toList();
    }

    @Override
    public EventLogResponseDto getEventLogById(Long id) {

        EventLog eventLog = eventLogRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Event log not found with id: " + id));

        return mapper.toEventLogResponse(eventLog);
    }

    @Override
    public List<EventLogResponseDto> getEventLogsByBookingId(Long bookingId) {

        List<EventLog> eventLogs =
                eventLogRepository.findByBooking_IdOrderByCreatedAtDesc(bookingId);

        return eventLogs.stream()
                .map(mapper::toEventLogResponse)
                .toList();
    }

    @Override
    public List<EventLogResponseDto> getEventLogsBySlotId(Long slotId) {

        List<EventLog> eventLogs =
                eventLogRepository.findByParkingSlot_IdOrderByCreatedAtDesc(slotId);

        return eventLogs.stream()
                .map(mapper::toEventLogResponse)
                .toList();
    }
}