package com.example.demo.repo;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.demo.entity.Booking;
import com.example.demo.enums.BookingStatus;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    Optional<Booking> findByBookingCode(String bookingCode);

    boolean existsByBookingCode(String bookingCode);

    List<Booking> findByUser_Id(Long userId);

    List<Booking> findByVehicle_Id(Long vehicleId);

    List<Booking> findByParkingSlot_Id(Long slotId);

    List<Booking> findByStatus(BookingStatus status);

    List<Booking> findByUser_IdAndStatus(
            Long userId, BookingStatus status);

    List<Booking> findByParkingSlot_IdAndStatus(
            Long slotId, BookingStatus status);

    List<Booking> findByStartTimeBetween(
            Instant start, Instant end);

    List<Booking> findByStatusAndStartTimeBefore(
            BookingStatus status, Instant time);

    List<Booking> findByStatusAndEndTimeBefore(
            BookingStatus status, Instant time);
    
    boolean existsByVehicle_Id(Long vehicleId);
    
    

    // Check whether a slot is already booked in given time window
    @Query("""
        SELECT CASE WHEN COUNT(b) > 0 THEN TRUE ELSE FALSE END
        FROM Booking b
        WHERE b.parkingSlot.id = :slotId
        AND b.status IN :statuses
        AND b.startTime < :newEnd
        AND :newStart < b.endTime
        """)
    boolean existsOverlap(
            @Param("slotId") Long slotId,
            @Param("newStart") Instant newStart,
            @Param("newEnd") Instant newEnd,
            @Param("statuses") List<BookingStatus> statuses
    );

    // Search bookings by optional filters
    @Query("""
        SELECT b FROM Booking b
        JOIN b.vehicle v
        WHERE (:status IS NULL OR b.status = :status)
        AND (:userId IS NULL OR b.user.id = :userId)
        AND (:plateNumber IS NULL
             OR LOWER(v.plateNumber) = LOWER(:plateNumber))
        AND (:fromTime IS NULL OR b.startTime >= :fromTime)
        AND (:toTime IS NULL OR b.startTime <= :toTime)
        ORDER BY b.startTime DESC
        """)
    List<Booking> searchBookings(
            @Param("status") BookingStatus status,
            @Param("userId") Long userId,
            @Param("plateNumber") String plateNumber,
            @Param("fromTime") Instant fromTime,
            @Param("toTime") Instant toTime
    );
}
