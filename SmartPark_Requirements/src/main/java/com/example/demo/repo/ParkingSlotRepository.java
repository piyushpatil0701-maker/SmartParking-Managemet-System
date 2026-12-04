
package com.example.demo.repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.demo.entity.ParkingSlot;
import com.example.demo.enums.SlotStatus;
import com.example.demo.enums.SlotType;

import jakarta.persistence.LockModeType;

public interface ParkingSlotRepository
        extends JpaRepository<ParkingSlot, Long> {

    // Find parking slot by its unique code
    Optional<ParkingSlot> findByCode(String code);

    // Check whether slot code already exists
    boolean existsByCode(String code);

    // Find slots by their status
    List<ParkingSlot> findBySlotStatus(SlotStatus slotStatus);

    // Find slots by their type
    List<ParkingSlot> findBySlotType(SlotType slotType);

    // Find slots by parking level
    List<ParkingSlot> findByLevel(Integer level);

    // Find slots by status and type
    List<ParkingSlot> findBySlotStatusAndSlotType(
            SlotStatus slotStatus,
            SlotType slotType
    );

    // Lock a particular slot while booking
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM ParkingSlot s WHERE s.id = :id")
    Optional<ParkingSlot> lockById(@Param("id") Long id);
}
