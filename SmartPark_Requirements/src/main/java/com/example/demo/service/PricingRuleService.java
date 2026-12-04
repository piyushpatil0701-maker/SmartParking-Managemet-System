
package com.example.demo.service;

import java.util.List;

import com.example.demo.dto.PricingRuleRequestDto;
import com.example.demo.dto.PricingRuleResponseDto;
import com.example.demo.enums.PricingRuleType;

public interface PricingRuleService {

    PricingRuleResponseDto createPricingRule(PricingRuleRequestDto dto);

    List<PricingRuleResponseDto> getAllPricingRules();

    PricingRuleResponseDto getPricingRuleById(Long id);

    PricingRuleResponseDto updatePricingRule(
            Long id,
            PricingRuleRequestDto dto
    );

    void deletePricingRule(Long id);

    List<PricingRuleResponseDto> getActivePricingRules();

    List<PricingRuleResponseDto> getActivePricingRulesByType(
            PricingRuleType ruleType
    );
}
