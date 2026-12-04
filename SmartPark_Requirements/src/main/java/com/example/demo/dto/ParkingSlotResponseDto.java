package com.example.demo.dto;

import com.example.demo.enums.SlotStatus;
import com.example.demo.enums.SlotType;

import lombok.Data;

@Data
public class ParkingSlotResponseDto {

	private Long id;
	private String code;
	private Integer level;
	private String zone;
	private SlotType slotType;
	private SlotStatus status;
	private Double baseRatePerHour;
}
