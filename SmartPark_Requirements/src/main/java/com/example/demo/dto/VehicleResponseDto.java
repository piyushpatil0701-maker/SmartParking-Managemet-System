package com.example.demo.dto;

import com.example.demo.enums.VehicleType;

import lombok.Data;

@Data
public class VehicleResponseDto {

	private Long id;
    private String plateNumber;
    private VehicleType vehicleType;
    private Long ownerId;
}
