package com.sheshape.service.subscription;

import com.sheshape.model.UserSubscription;

public interface SubscriptionService {
    UserSubscription createSubscription(Long userId, String planType, Long paymentMethodId, String paymentAccountNumber, String paymentReference, String customerNotes);
    
    UserSubscription getUserActiveSubscription(Long userId);
    
    boolean hasActiveSubscription(Long userId);
    
    void cancelSubscription(Long userId);
    
    boolean canAccessProgram(Long userId, Long programId);
    
    boolean canAccessNutritionPlan(Long userId, Long planId);
}