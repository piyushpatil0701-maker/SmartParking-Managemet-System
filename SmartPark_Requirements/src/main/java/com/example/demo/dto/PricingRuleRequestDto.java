package com.example.demo.dto;

import java.math.BigDecimal;

import com.example.demo.enums.PricingRuleType;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class PricingRuleRequestDto {

	 @NotBlank(message = "Rule name is required")
	    private String name;

	    private Boolean active = true;

	    @NotNull(message = "Rule type is required")
	    private PricingRuleType ruleType;

	    private Double threshold;

	    private Integer startHour;

	    private Integer endHour;

	    @NotNull(message = "Multiplier is required")
	    @Positive(message = "Multiplier must be positive")
	    private BigDecimal multiplier;

	    private BigDecimal overstayMultiplier;
}
