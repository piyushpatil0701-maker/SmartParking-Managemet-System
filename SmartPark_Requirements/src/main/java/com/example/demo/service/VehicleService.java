package com.example.demo.service;

import java.util.List;

import com.example.demo.dto.VehicleRequestDto;
import com.example.demo.dto.VehicleResponseDto;

public interface VehicleService {

	VehicleResponseDto createVehicle(VehicleRequestDto dto);

	List<VehicleResponseDto> getAllVehicles();

	VehicleResponseDto getVehicleById(Long id);

	VehicleResponseDto updateVehicle(Long id, VehicleRequestDto dto);

	void deleteVehicle(Long id);
}
