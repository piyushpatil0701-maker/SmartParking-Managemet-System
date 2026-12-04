package com.example.demo.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.entity.EventLog;

public interface EventLogRepository extends JpaRepository<EventLog, Long>{

	 // Find all events of a booking
    List<EventLog> findByBooking_IdOrderByCreatedAtAsc(
            Long bookingId);

    List<EventLog> findByBooking_IdOrderByCreatedAtDesc(Long bookingId);

    // Find all events of a parking slot
    List<EventLog> findByParkingSlot_IdOrderByCreatedAtDesc(
            Long slotId);

    // Find events created by a particular user
    List<EventLog> findByActor_IdOrderByCreatedAtDesc(
            Long actorId);

    // Find latest events
    List<EventLog> findTop20ByOrderByCreatedAtDesc();
}
