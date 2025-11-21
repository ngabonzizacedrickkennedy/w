package com.sheshape.service.subscription.impl;

import com.sheshape.exception.BadRequestException;
import com.sheshape.exception.ResourceNotFoundException;
import com.sheshape.model.NutritionPlan;
import com.sheshape.model.User;
import com.sheshape.model.UserSubscription;
import com.sheshape.repository.NutritionPlanRepository;
import com.sheshape.repository.UserRepository;
import com.sheshape.repository.UserSubscriptionRepository;
import com.sheshape.service.subscription.SubscriptionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class SubscriptionServiceImpl implements SubscriptionService {
    
    private final UserSubscriptionRepository subscriptionRepository;
    private final UserRepository userRepository;
        private final NutritionPlanRepository nutritionPlanRepository;
    @Override
    @Transactional
    public UserSubscription createSubscription(Long userId, String planType, String paymentMethod) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        // Check if user already has active subscription
        if (hasActiveSubscription(userId)) {
            throw new BadRequestException("User already has an active subscription");
        }
        
        UserSubscription subscription = new UserSubscription();
        subscription.setUser(user);
        subscription.setPlanType(UserSubscription.PlanType.valueOf(planType.toUpperCase()));
        subscription.setStatus(UserSubscription.SubscriptionStatus.ACTIVE);
        subscription.setStartDate(LocalDateTime.now());
        subscription.setPaymentMethod(paymentMethod);
        
        // Set amount and expiry based on plan type
        if ("MONTHLY".equalsIgnoreCase(planType)) {
            subscription.setAmount(new BigDecimal("19.00"));
            subscription.setExpiryDate(LocalDateTime.now().plusMonths(1));
        } else if ("ANNUAL".equalsIgnoreCase(planType)) {
            subscription.setAmount(new BigDecimal("149.00"));
            subscription.setExpiryDate(LocalDateTime.now().plusYears(1));
        } else {
            throw new BadRequestException("Invalid plan type");
        }
        
        return subscriptionRepository.save(subscription);
    }
    
    @Override
    public UserSubscription getUserActiveSubscription(Long userId) {
        return subscriptionRepository.findActiveSubscriptionByUserId(userId, LocalDateTime.now())
            .orElse(null);
    }
    
    @Override
    public boolean hasActiveSubscription(Long userId) {
        return subscriptionRepository.existsByUserIdAndStatusAndExpiryDateAfter(
            userId, 
            UserSubscription.SubscriptionStatus.ACTIVE, 
            LocalDateTime.now()
        );
    }
    
    @Override
    @Transactional
    public void cancelSubscription(Long userId) {
        UserSubscription subscription = getUserActiveSubscription(userId);
        if (subscription != null) {
            subscription.setStatus(UserSubscription.SubscriptionStatus.CANCELLED);
            subscriptionRepository.save(subscription);
        }
    }
    // Location: sheShape/src/main/java/com/sheshape/service/subscription/impl/SubscriptionServiceImpl.java

@Override
public boolean canAccessProgram(Long userId, Long programId) {
    return hasActiveSubscription(userId);
}

@Override
public boolean canAccessNutritionPlan(Long userId, Long planId) {
    if (!hasActiveSubscription(userId)) {
        return false;
    }
    
    // Get the plan
    NutritionPlan plan = nutritionPlanRepository.findById(planId)
        .orElseThrow(() -> new ResourceNotFoundException("Nutrition plan not found"));
    
    // Check subscription level
    UserSubscription subscription = getUserActiveSubscription(userId);
    
    // Monthly subscribers can access plans under $20
    if (subscription.getPlanType() == UserSubscription.PlanType.MONTHLY) {
        return plan.getPrice().compareTo(new BigDecimal("20.00")) < 0;
    }
    
    // Annual subscribers can access all plans
    return subscription.getPlanType() == UserSubscription.PlanType.ANNUAL;
}
}