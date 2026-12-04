
package com.example.demo.serviceimpl;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.dto.Mapper;
import com.example.demo.dto.PricingRuleRequestDto;
import com.example.demo.dto.PricingRuleResponseDto;
import com.example.demo.entity.PricingRule;
import com.example.demo.enums.PricingRuleType;
import com.example.demo.exceptions.ResourceNotFoundException;
import com.example.demo.repo.PricingRuleRepository;
import com.example.demo.service.PricingRuleService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class PricingRuleServiceImpl implements PricingRuleService {

    private final PricingRuleRepository pricingRuleRepository;
    private final Mapper smartParkMapper;

    @Override
    public PricingRuleResponseDto createPricingRule(
            PricingRuleRequestDto dto) {

        PricingRule pricingRule =
                smartParkMapper.toPricingRuleEntity(dto);

        PricingRule savedRule =
                pricingRuleRepository.save(pricingRule);

        return smartParkMapper.toPricingRuleResponse(savedRule);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PricingRuleResponseDto> getAllPricingRules() {

        return pricingRuleRepository.findAllByOrderByIdAsc()
                .stream()
                .map(smartParkMapper::toPricingRuleResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PricingRuleResponseDto getPricingRuleById(Long id) {

        PricingRule pricingRule =
                pricingRuleRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Pricing rule not found with id: " + id
                                )
                        );

        return smartParkMapper.toPricingRuleResponse(pricingRule);
    }

    @Override
    public PricingRuleResponseDto updatePricingRule(
            Long id,
            PricingRuleRequestDto dto) {

        PricingRule existingRule =
                pricingRuleRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Pricing rule not found with id: " + id
                                )
                        );

        existingRule.setName(dto.getName());
        existingRule.setActive(dto.getActive());
        existingRule.setRuleType(dto.getRuleType());
        existingRule.setThreshold(dto.getThreshold());
        existingRule.setStartHour(dto.getStartHour());
        existingRule.setEndHour(dto.getEndHour());
        existingRule.setMultiplier(dto.getMultiplier());
        existingRule.setOverstayMultiplier(dto.getOverstayMultiplier());

        PricingRule updatedRule =
                pricingRuleRepository.save(existingRule);

        return smartParkMapper.toPricingRuleResponse(updatedRule);
    }

    @Override
    public void deletePricingRule(Long id) {

        PricingRule pricingRule =
                pricingRuleRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Pricing rule not found with id: " + id
                                )
                        );

        pricingRuleRepository.delete(pricingRule);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PricingRuleResponseDto> getActivePricingRules() {

        return pricingRuleRepository.findByActiveTrue()
                .stream()
                .map(smartParkMapper::toPricingRuleResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<PricingRuleResponseDto> getActivePricingRulesByType(
            PricingRuleType ruleType) {

        return pricingRuleRepository
                .findByRuleTypeAndActiveTrueOrderByIdAsc(ruleType)
                .stream()
                .map(smartParkMapper::toPricingRuleResponse)
                .toList();
    }
}
