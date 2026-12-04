package com.example.demo.dto;

import com.example.demo.enums.SlotStatus;
import com.example.demo.enums.SlotType;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class ParkingSlotRequestDto {

	@NotBlank(message = "Slot code is required")
    private String code;

    @NotNull(message = "Level is required")
    private Integer level;

    private String zone;

    @NotNull(message = "Slot type is required")
    private SlotType slotType;

    private SlotStatus status;

    @NotNull(message = "Base rate is required")
    @Positive(message = "Base rate must be positive")
    private Double baseRatePerHour;
}
