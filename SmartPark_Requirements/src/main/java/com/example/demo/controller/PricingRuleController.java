package com.example.demo.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import com.example.demo.dto.PricingRuleRequestDto;
import com.example.demo.dto.PricingRuleResponseDto;
import com.example.demo.enums.PricingRuleType;
import com.example.demo.service.PricingRuleService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/pricing-rules")
@RequiredArgsConstructor
public class PricingRuleController {

    private final PricingRuleService pricingRuleService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PricingRuleResponseDto createPricingRule(
            @Valid @RequestBody PricingRuleRequestDto dto) {

        return pricingRuleService.createPricingRule(dto);
    }

    @GetMapping
    public List<PricingRuleResponseDto> getAllPricingRules() {

        return pricingRuleService.getAllPricingRules();
    }

    @GetMapping("/{id}")
    public PricingRuleResponseDto getPricingRuleById(
            @PathVariable Long id) {

        return pricingRuleService.getPricingRuleById(id);
    }

    @PutMapping("/{id}")
    public PricingRuleResponseDto updatePricingRule(
            @PathVariable Long id,
            @Valid @RequestBody PricingRuleRequestDto dto) {

        return pricingRuleService.updatePricingRule(id, dto);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletePricingRule(@PathVariable Long id) {

        pricingRuleService.deletePricingRule(id);
    }

    @GetMapping("/active")
    public List<PricingRuleResponseDto> getActivePricingRules() {

        return pricingRuleService.getActivePricingRules();
    }

    @GetMapping("/active/type/{ruleType}")
    public List<PricingRuleResponseDto> getActivePricingRulesByType(
            @PathVariable PricingRuleType ruleType) {

        return pricingRuleService.getActivePricingRulesByType(ruleType);
    }
}