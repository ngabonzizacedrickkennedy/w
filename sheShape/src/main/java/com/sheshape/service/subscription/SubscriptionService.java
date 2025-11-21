package com.sheshape.service.subscription;

import com.sheshape.model.UserSubscription;

import java.math.BigDecimal;

public interface SubscriptionService {
    UserSubscription createSubscription(Long userId, String planType, String paymentMethod);
    UserSubscription getUserActiveSubscription(Long userId);
    boolean hasActiveSubscription(Long userId);
    void cancelSubscription(Long userId);
  
boolean canAccessProgram(Long userId, Long programId);
boolean canAccessNutritionPlan(Long userId, Long planId);
}