package com.sheshape.service.subscription.impl;

import com.sheshape.exception.BadRequestException;
import com.sheshape.exception.ResourceNotFoundException;
import com.sheshape.model.NutritionPlan;
import com.sheshape.model.User;
import com.sheshape.model.UserSubscription;
import com.sheshape.model.PaymentMethod;
import com.sheshape.model.order.Order;
import com.sheshape.repository.NutritionPlanRepository;
import com.sheshape.repository.UserRepository;
import com.sheshape.repository.UserSubscriptionRepository;
import com.sheshape.repository.PaymentMethodRepository;
import com.sheshape.repository.order.OrderRepository;
import com.sheshape.service.subscription.SubscriptionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;

@Service
@RequiredArgsConstructor
@Slf4j
public class SubscriptionServiceImpl implements SubscriptionService {
    
    private final UserSubscriptionRepository subscriptionRepository;
    private final UserRepository userRepository;
    private final NutritionPlanRepository nutritionPlanRepository;
    private final OrderRepository orderRepository;
    private final PaymentMethodRepository paymentMethodRepository;

    @Override
    @Transactional
    public UserSubscription createSubscription(Long userId, String planType, Long paymentMethodId, String paymentAccountNumber, String paymentReference, String customerNotes) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        if (hasActiveSubscription(userId)) {
            throw new BadRequestException("User already has an active subscription");
        }
        
        UserSubscription subscription = new UserSubscription();
        subscription.setUser(user);
        subscription.setPlanType(UserSubscription.PlanType.valueOf(planType.toUpperCase()));
        subscription.setStatus(UserSubscription.SubscriptionStatus.ACTIVE);
        subscription.setStartDate(LocalDateTime.now());
        subscription.setPaymentMethod("BANK_TRANSFER");
        
        if ("MONTHLY".equalsIgnoreCase(planType)) {
            subscription.setAmount(new BigDecimal("19.00"));
            subscription.setExpiryDate(LocalDateTime.now().plusMonths(1));
        } else if ("ANNUAL".equalsIgnoreCase(planType)) {
            subscription.setAmount(new BigDecimal("149.00"));
            subscription.setExpiryDate(LocalDateTime.now().plusYears(1));
        } else {
            throw new BadRequestException("Invalid plan type");
        }
        
        UserSubscription savedSubscription = subscriptionRepository.save(subscription);
        
        // CREATE ORDER
        PaymentMethod paymentMethod = paymentMethodRepository.findById(paymentMethodId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment method not found"));
        
        Order order = Order.builder()
                .user(user)
                .orderNumber(generateOrderNumber())
                .status(Order.OrderStatus.CONFIRMED)
                .paymentStatus(Order.PaymentStatus.PENDING)
                .paymentMethod(Order.PaymentMethod.BANK_TRANSFER)
                .paymentMethodUsed(paymentMethod)
                .paymentAccountNumber(paymentAccountNumber)
                .paymentReference(paymentReference)
                .subtotal(subscription.getAmount())
                .taxAmount(BigDecimal.ZERO)
                .shippingAmount(BigDecimal.ZERO)
                .totalAmount(subscription.getAmount())
                .customerNotes(customerNotes)
                .items(new ArrayList<>())
                .build();

        orderRepository.save(order);
        log.info("Subscription order created: {} for user: {} type: {}", 
                 order.getOrderNumber(), userId, subscription.getPlanType());
        
        return savedSubscription;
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

    @Override
    public boolean canAccessProgram(Long userId, Long programId) {
        return hasActiveSubscription(userId);
    }

    @Override
    public boolean canAccessNutritionPlan(Long userId, Long planId) {
        if (!hasActiveSubscription(userId)) {
            return false;
        }
        
        NutritionPlan plan = nutritionPlanRepository.findById(planId)
            .orElseThrow(() -> new ResourceNotFoundException("Nutrition plan not found"));
        
        UserSubscription subscription = getUserActiveSubscription(userId);
        
        if (subscription.getPlanType() == UserSubscription.PlanType.MONTHLY) {
            return plan.getPrice().compareTo(new BigDecimal("20.00")) < 0;
        }
        
        return subscription.getPlanType() == UserSubscription.PlanType.ANNUAL;
    }

    private String generateOrderNumber() {
        return "ORD-" + System.currentTimeMillis();
    }
}