package com.example.demo.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.demo.entity.PricingRule;
import com.example.demo.enums.PricingRuleType;

public interface PricingRuleRepository extends JpaRepository<PricingRule, Long> {

	List<PricingRule> findByActiveTrue();

	List<PricingRule> findByRuleType(PricingRuleType ruleType);

	// Find active rules by type
	List<PricingRule> findByRuleTypeAndActiveTrue(PricingRuleType ruleType);

	// Find active pricing rules by type, ordered by ID
	List<PricingRule> findByRuleTypeAndActiveTrueOrderByIdAsc(PricingRuleType ruleType);

	// Find all rules sorted by ID
	List<PricingRule> findAllByOrderByIdAsc();
}
