
package com.example.demo.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.demo.dto.VehicleRequestDto;
import com.example.demo.dto.VehicleResponseDto;
import com.example.demo.service.VehicleService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/vehicles")
@RequiredArgsConstructor
public class VehicleController {

    private final VehicleService vehicleService;

    // Create Vehicle
    @PostMapping
    public ResponseEntity<VehicleResponseDto> createVehicle(
            @Valid @RequestBody VehicleRequestDto dto) {

        VehicleResponseDto response =
                vehicleService.createVehicle(dto);

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    // Get All Vehicles
    @GetMapping
    public ResponseEntity<List<VehicleResponseDto>> getAllVehicles() {

        List<VehicleResponseDto> vehicles =
                vehicleService.getAllVehicles();

        return ResponseEntity.ok(vehicles);
    }

    // Get Vehicle By ID
    @GetMapping("/{id}")
    public ResponseEntity<VehicleResponseDto> getVehicleById(
            @PathVariable Long id) {

        VehicleResponseDto response =
                vehicleService.getVehicleById(id);

        return ResponseEntity.ok(response);
    }

    // Update Vehicle
    @PutMapping("/{id}")
    public ResponseEntity<VehicleResponseDto> updateVehicle(
            @PathVariable Long id,
            @Valid @RequestBody VehicleRequestDto dto) {

        VehicleResponseDto response =
                vehicleService.updateVehicle(id, dto);

        return ResponseEntity.ok(response);
    }

    // Delete Vehicle
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteVehicle(
            @PathVariable Long id) {

        vehicleService.deleteVehicle(id);

        return ResponseEntity.noContent().build();
    }
}
