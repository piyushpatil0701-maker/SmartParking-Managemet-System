package com.example.demo.dto;

import java.math.BigDecimal;

import com.example.demo.enums.PricingRuleType;

import lombok.Data;

@Data
public class PricingRuleResponseDto {

	private Long id;
	private String name;
	private Boolean active;
	private PricingRuleType ruleType;
	private Double threshold;
	private Integer startHour;
	private Integer endHour;
	private BigDecimal multiplier;
	private BigDecimal overstayMultiplier;
}
