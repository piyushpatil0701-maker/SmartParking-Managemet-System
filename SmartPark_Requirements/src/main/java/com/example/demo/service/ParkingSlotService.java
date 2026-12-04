
package com.example.demo.service;

import java.util.List;

import com.example.demo.dto.ParkingSlotRequestDto;
import com.example.demo.dto.ParkingSlotResponseDto;

public interface ParkingSlotService {

    ParkingSlotResponseDto createParkingSlot(ParkingSlotRequestDto dto);

    List<ParkingSlotResponseDto> getAllParkingSlots();

    ParkingSlotResponseDto getParkingSlotById(Long id);

    ParkingSlotResponseDto updateParkingSlot(
            Long id,
            ParkingSlotRequestDto dto
    );

    void deleteParkingSlot(Long id);
}
