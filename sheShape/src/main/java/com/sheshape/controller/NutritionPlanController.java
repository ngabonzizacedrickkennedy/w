package com.sheshape.controller;

import com.sheshape.dto.NutritionPlanDto;
import com.sheshape.dto.UserNutritionPlanDto;
import com.sheshape.model.NutritionPlan;
import com.sheshape.service.NutritionPlanService;
import com.sheshape.service.UserService;
import com.sheshape.service.subscription.SubscriptionService;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/nutrition")
public class NutritionPlanController {

    private final NutritionPlanService nutritionPlanService;
    private final UserService userService;
    private final SubscriptionService subscriptionService;

    public NutritionPlanController(NutritionPlanService nutritionPlanService, UserService userService, SubscriptionService subscriptionService) {
        this.nutritionPlanService = nutritionPlanService;
        this.userService = userService;
        this.subscriptionService = subscriptionService;  
    }

    @GetMapping("/plans")
    public ResponseEntity<List<NutritionPlanDto>> getAllActivePlans() {
        return ResponseEntity.ok(nutritionPlanService.getActiveNutritionPlans());
    }
    
    @GetMapping("/plans/all")
    @PreAuthorize("hasRole('ADMIN') or hasRole('NUTRITIONIST')")
    public ResponseEntity<List<NutritionPlanDto>> getAllPlans() {
        return ResponseEntity.ok(nutritionPlanService.getAllNutritionPlans());
    }
    
    @GetMapping("/plans/{id}")
    public ResponseEntity<NutritionPlanDto> getPlanById(@PathVariable Long id) {
        return ResponseEntity.ok(nutritionPlanService.getNutritionPlanById(id));
    }
    
    @GetMapping("/nutritionist/{nutritionistId}/plans")
    public ResponseEntity<List<NutritionPlanDto>> getPlansByNutritionist(@PathVariable Long nutritionistId) {
        return ResponseEntity.ok(nutritionPlanService.getNutritionPlansByNutritionist(nutritionistId));
    }
    
    @PostMapping("/plans")
    @PreAuthorize("hasRole('NUTRITIONIST') or hasRole('ADMIN')")
    public ResponseEntity<NutritionPlanDto> createPlan(@Valid @RequestBody NutritionPlanDto planDto) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(nutritionPlanService.createNutritionPlan(planDto));
    }
    
    @PutMapping("/plans/{id}")
    @PreAuthorize("hasRole('NUTRITIONIST') or hasRole('ADMIN')")
    public ResponseEntity<NutritionPlanDto> updatePlan(
            @PathVariable Long id, 
            @Valid @RequestBody NutritionPlanDto planDto) {
        return ResponseEntity.ok(nutritionPlanService.updateNutritionPlan(id, planDto));
    }
    
    @DeleteMapping("/plans/{id}")
    @PreAuthorize("hasRole('NUTRITIONIST') or hasRole('ADMIN')")
    public ResponseEntity<Void> deletePlan(@PathVariable Long id) {
        nutritionPlanService.deleteNutritionPlan(id);
        return ResponseEntity.noContent().build();
    }
    
    @GetMapping("/users/{userId}/plans")
    @PreAuthorize("hasRole('ADMIN') or hasRole('NUTRITIONIST') or @userSecurity.isCurrentUser(#userId)")
    public ResponseEntity<List<UserNutritionPlanDto>> getUserPlans(@PathVariable Long userId) {
        return ResponseEntity.ok(nutritionPlanService.getUserNutritionPlans(userId));
    }
    
    @GetMapping("/plans/{planId}/users")
    @PreAuthorize("hasRole('NUTRITIONIST') or hasRole('ADMIN')")
    public ResponseEntity<List<UserNutritionPlanDto>> getPlanUsers(@PathVariable Long planId) {
        return ResponseEntity.ok(nutritionPlanService.getUsersForNutritionPlan(planId));
    }
    
    @PutMapping("/users/{userId}/plans/{planId}/status")
    @PreAuthorize("hasRole('ADMIN') or @userSecurity.isCurrentUser(#userId)")
    public ResponseEntity<UserNutritionPlanDto> updateUserPlanStatus(
            @PathVariable Long userId, 
            @PathVariable Long planId, 
            @RequestParam String status) {
        return ResponseEntity.ok(nutritionPlanService.updateUserNutritionPlanStatus(userId, planId, status));
    }
    
    @GetMapping("/my-plans")
    public ResponseEntity<List<UserNutritionPlanDto>> getCurrentUserPlans() {
        Long userId = userService.getCurrentUser().getId();
        return ResponseEntity.ok(nutritionPlanService.getUserNutritionPlans(userId));
    }
    
    @PutMapping("/plans/{id}/deactivate")
    @PreAuthorize("hasRole('NUTRITIONIST')")
    public ResponseEntity<NutritionPlan> deactivatePlan(@PathVariable Long id) {
        NutritionPlan deactivatedPlan = nutritionPlanService.deactivatePlan(id);
        return ResponseEntity.ok(deactivatedPlan);
    }

    @PutMapping("/plans/{id}/activate")
    @PreAuthorize("hasRole('NUTRITIONIST')")
    public ResponseEntity<NutritionPlan> activatePlan(@PathVariable Long id) {
        NutritionPlan activatedPlan = nutritionPlanService.activatePlan(id);
        return ResponseEntity.ok(activatedPlan);
    }

    @PostMapping("/plans/{planId}/enroll-with-subscription")
    public ResponseEntity<UserNutritionPlanDto> enrollWithSubscription(@PathVariable Long planId) {
        Long userId = userService.getCurrentUser().getId();
        
        if (!subscriptionService.hasActiveSubscription(userId)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(null);
        }
        
        if (!subscriptionService.canAccessNutritionPlan(userId, planId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(null);
        }
        
        // This endpoint bypasses payment - subscription users get free access
        UserNutritionPlanDto enrollment = nutritionPlanService.purchaseNutritionPlan(
            userId, 
            planId,
            null,  // No payment method needed
            null,  // No account number needed
            null,  // No reference needed
            "Enrolled via active subscription"
        );
        
        return ResponseEntity.status(HttpStatus.CREATED).body(enrollment);
    }
}