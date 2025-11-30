package com.sheshape.controller;

import com.sheshape.dto.SubscriptionPlanDto;
import com.sheshape.service.SubscriptionPlanService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/subscription-plans")
@RequiredArgsConstructor
public class SubscriptionPlanController {
    
    private final SubscriptionPlanService subscriptionPlanService;
    
    @GetMapping
    public ResponseEntity<List<SubscriptionPlanDto>> getAllPlans() {
        return ResponseEntity.ok(subscriptionPlanService.getAllPlans());
    }
    
    @GetMapping("/{planType}")
    public ResponseEntity<SubscriptionPlanDto> getPlanByType(@PathVariable String planType) {
        return ResponseEntity.ok(subscriptionPlanService.getPlanByType(planType.toUpperCase()));
    }
    
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SubscriptionPlanDto> updatePlan(
            @PathVariable Long id,
            @RequestBody SubscriptionPlanDto dto) {
        return ResponseEntity.ok(subscriptionPlanService.updatePlan(id, dto));
    }
    
    @PostMapping("/initialize")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> initializePlans() {
        subscriptionPlanService.initializePlans();
        return ResponseEntity.ok().build();
    }
}