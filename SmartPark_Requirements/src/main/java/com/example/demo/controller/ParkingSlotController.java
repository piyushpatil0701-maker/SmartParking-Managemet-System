package com.example.demo.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.example.demo.dto.ParkingSlotRequestDto;
import com.example.demo.dto.ParkingSlotResponseDto;
import com.example.demo.service.ParkingSlotService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/parking-slots")
@RequiredArgsConstructor
public class ParkingSlotController {

    private final ParkingSlotService parkingSlotService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ParkingSlotResponseDto createParkingSlot(
            @Valid @RequestBody ParkingSlotRequestDto dto) {

        return parkingSlotService.createParkingSlot(dto);
    }

    @GetMapping
    public List<ParkingSlotResponseDto> getAllParkingSlots() {

        return parkingSlotService.getAllParkingSlots();
    }

    @GetMapping("/{id}")
    public ParkingSlotResponseDto getParkingSlotById(
            @PathVariable Long id) {

        return parkingSlotService.getParkingSlotById(id);
    }

    @PutMapping("/{id}")
    public ParkingSlotResponseDto updateParkingSlot(
            @PathVariable Long id,
            @Valid @RequestBody ParkingSlotRequestDto dto) {

        return parkingSlotService.updateParkingSlot(id, dto);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteParkingSlot(@PathVariable Long id) {

        parkingSlotService.deleteParkingSlot(id);
    }
}