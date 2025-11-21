package com.sheshape.controller;

import com.sheshape.model.UserSubscription;
import com.sheshape.service.UserService;
import com.sheshape.service.subscription.SubscriptionService;
import com.sheshape.dto.UserDto;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/subscriptions")
@RequiredArgsConstructor
public class SubscriptionController {
    
    private final SubscriptionService subscriptionService;
    private final UserService userService;
    
    @PostMapping("/subscribe")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<UserSubscription> subscribe(@RequestBody Map<String, String> request) {
        UserDto currentUser = userService.getCurrentUser();
        
        String planType = request.get("planType");
        String paymentMethod = request.getOrDefault("paymentMethod", "CREDIT_CARD");
        
        UserSubscription subscription = subscriptionService.createSubscription(
            currentUser.getId(), 
            planType, 
            paymentMethod
        );
        
        return ResponseEntity.ok(subscription);
    }
    
    @GetMapping("/my-subscription")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<UserSubscription> getMySubscription() {
        UserDto currentUser = userService.getCurrentUser();
        UserSubscription subscription = subscriptionService.getUserActiveSubscription(currentUser.getId());
        return ResponseEntity.ok(subscription);
    }
    
    @GetMapping("/status")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<Map<String, Boolean>> checkSubscriptionStatus() {
        UserDto currentUser = userService.getCurrentUser();
        boolean hasActive = subscriptionService.hasActiveSubscription(currentUser.getId());
        return ResponseEntity.ok(Map.of("hasActiveSubscription", hasActive));
    }
    
    @DeleteMapping("/cancel")
    @PreAuthorize("hasRole('CLIENT')")
    public ResponseEntity<Void> cancelSubscription() {
        UserDto currentUser = userService.getCurrentUser();
        subscriptionService.cancelSubscription(currentUser.getId());
        return ResponseEntity.noContent().build();
    }
    @GetMapping("/can-access-program/{programId}")
public ResponseEntity<Boolean> canAccessProgram(@PathVariable Long programId) {
    Long userId = userService.getCurrentUser().getId();
    boolean canAccess = subscriptionService.canAccessProgram(userId, programId);
    return ResponseEntity.ok(canAccess);
}

@GetMapping("/can-access-nutrition/{planId}")
public ResponseEntity<Boolean> canAccessNutritionPlan(@PathVariable Long planId) {
    Long userId = userService.getCurrentUser().getId();
    boolean canAccess = subscriptionService.canAccessNutritionPlan(userId, planId);
    return ResponseEntity.ok(canAccess);
}
}