package com.sheshape.service;

import com.sheshape.dto.SubscriptionPlanDto;
import com.sheshape.exception.ResourceNotFoundException;
import com.sheshape.model.SubscriptionPlan;
import com.sheshape.repository.SubscriptionPlanRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class SubscriptionPlanService {
    
    private final SubscriptionPlanRepository subscriptionPlanRepository;
    
    public List<SubscriptionPlanDto> getAllPlans() {
        return subscriptionPlanRepository.findAll().stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }
    
    public SubscriptionPlanDto getPlanByType(String planType) {
        SubscriptionPlan plan = subscriptionPlanRepository
                .findByPlanType(SubscriptionPlan.PlanType.valueOf(planType))
                .orElseThrow(() -> new ResourceNotFoundException("Subscription plan not found: " + planType));
        return toDto(plan);
    }
    
    public BigDecimal getPriceByType(String planType) {
        SubscriptionPlan plan = subscriptionPlanRepository
                .findByPlanType(SubscriptionPlan.PlanType.valueOf(planType))
                .orElse(null);
        
        if (plan != null) {
            return plan.getPrice();
        }
        
        // Fallback to hardcoded prices if not found in DB
        return "MONTHLY".equalsIgnoreCase(planType) 
                ? new BigDecimal("19.00") 
                : new BigDecimal("149.00");
    }
    
    @Transactional
    public SubscriptionPlanDto updatePlan(Long id, SubscriptionPlanDto dto) {
        SubscriptionPlan plan = subscriptionPlanRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subscription plan not found"));
        
        plan.setPrice(dto.getPrice());
        plan.setDescription(dto.getDescription());
        plan.setIsActive(dto.getIsActive());
        
        SubscriptionPlan updated = subscriptionPlanRepository.save(plan);
        log.info("Updated subscription plan: {} with price: {}", updated.getPlanType(), updated.getPrice());
        
        return toDto(updated);
    }
    
    @Transactional
    public void initializePlans() {
        // Initialize MONTHLY plan if not exists
        if (subscriptionPlanRepository.findByPlanType(SubscriptionPlan.PlanType.MONTHLY).isEmpty()) {
            SubscriptionPlan monthly = new SubscriptionPlan();
            monthly.setPlanType(SubscriptionPlan.PlanType.MONTHLY);
            monthly.setPrice(new BigDecimal("19.00"));
            monthly.setDescription("Access to basic programs and nutrition plans under $20");
            monthly.setIsActive(true);
            subscriptionPlanRepository.save(monthly);
            log.info("Initialized MONTHLY subscription plan");
        }
        
        // Initialize ANNUAL plan if not exists
        if (subscriptionPlanRepository.findByPlanType(SubscriptionPlan.PlanType.ANNUAL).isEmpty()) {
            SubscriptionPlan annual = new SubscriptionPlan();
            annual.setPlanType(SubscriptionPlan.PlanType.ANNUAL);
            annual.setPrice(new BigDecimal("149.00"));
            annual.setDescription("Full access to all programs, nutrition plans, and premium content");
            annual.setIsActive(true);
            subscriptionPlanRepository.save(annual);
            log.info("Initialized ANNUAL subscription plan");
        }
    }
    
    private SubscriptionPlanDto toDto(SubscriptionPlan plan) {
        return SubscriptionPlanDto.builder()
                .id(plan.getId())
                .planType(plan.getPlanType().name())
                .price(plan.getPrice())
                .description(plan.getDescription())
                .isActive(plan.getIsActive())
                .build();
    }
}