package com.sheshape.service.impl;

import com.sheshape.dto.NutritionPlanDto;
import com.sheshape.dto.UserNutritionPlanDto;
import com.sheshape.exception.BadRequestException;
import com.sheshape.exception.ResourceNotFoundException;
import com.sheshape.model.NutritionPlan;
import com.sheshape.model.User;
import com.sheshape.model.UserNutritionPlan;
import com.sheshape.model.PaymentMethod;
import com.sheshape.model.order.Order;
import com.sheshape.repository.NutritionPlanRepository;
import com.sheshape.repository.UserNutritionPlanRepository;
import com.sheshape.repository.UserRepository;
import com.sheshape.repository.PaymentMethodRepository;
import com.sheshape.repository.order.OrderRepository;
import com.sheshape.service.NutritionPlanService;
import jakarta.transaction.Transactional;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class NutritionPlanServiceImpl implements NutritionPlanService {
    private static final Logger log = LoggerFactory.getLogger(NutritionPlanServiceImpl.class);

    private final NutritionPlanRepository nutritionPlanRepository;
    private final UserRepository userRepository;
    private final UserNutritionPlanRepository userNutritionPlanRepository;
    private final OrderRepository orderRepository;
    private final PaymentMethodRepository paymentMethodRepository;

    public NutritionPlanServiceImpl(
            NutritionPlanRepository nutritionPlanRepository,
            UserRepository userRepository,
            UserNutritionPlanRepository userNutritionPlanRepository,
            OrderRepository orderRepository,
            PaymentMethodRepository paymentMethodRepository) {
        this.nutritionPlanRepository = nutritionPlanRepository;
        this.userRepository = userRepository;
        this.userNutritionPlanRepository = userNutritionPlanRepository;
        this.orderRepository = orderRepository;
        this.paymentMethodRepository = paymentMethodRepository;
    }

    @Override
    public List<NutritionPlanDto> getAllNutritionPlans() {
        return nutritionPlanRepository.findAll().stream()
                .map(NutritionPlanDto::new)
                .collect(Collectors.toList());
    }

    @Override
    public List<NutritionPlanDto> getActiveNutritionPlans() {
        return nutritionPlanRepository.findByIsActiveTrue().stream()
                .map(NutritionPlanDto::new)
                .collect(Collectors.toList());
    }

    @Override
    public NutritionPlanDto getNutritionPlanById(Long id) {
        NutritionPlan plan = nutritionPlanRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Nutrition plan not found with id: " + id));
        
        return new NutritionPlanDto(plan);
    }

    @Override
    public List<NutritionPlanDto> getNutritionPlansByNutritionist(Long nutritionistId) {
        return nutritionPlanRepository.findByNutritionistId(nutritionistId).stream()
                .map(NutritionPlanDto::new)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public NutritionPlanDto createNutritionPlan(NutritionPlanDto nutritionPlanDto) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        User nutritionist = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        if (nutritionist.getRole() != User.Role.NUTRITIONIST && nutritionist.getRole() != User.Role.ADMIN) {
            throw new AccessDeniedException("Only nutritionists can create nutrition plans");
        }
        
        NutritionPlan plan = new NutritionPlan();
        plan.setTitle(nutritionPlanDto.getTitle());
        plan.setDescription(nutritionPlanDto.getDescription());
        plan.setDurationDays(nutritionPlanDto.getDurationDays());
        plan.setPrice(nutritionPlanDto.getPrice());
        plan.setIsActive(nutritionPlanDto.getIsActive() != null ? nutritionPlanDto.getIsActive() : true);
        plan.setNutritionist(nutritionist);
        
        NutritionPlan savedPlan = nutritionPlanRepository.save(plan);
        
        return new NutritionPlanDto(savedPlan);
    }

    @Override
    @Transactional
    public NutritionPlanDto updateNutritionPlan(Long id, NutritionPlanDto nutritionPlanDto) {
        NutritionPlan plan = nutritionPlanRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Nutrition plan not found with id: " + id));
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        User currentUser = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        if (!plan.getNutritionist().getId().equals(currentUser.getId()) && 
                currentUser.getRole() != User.Role.ADMIN) {
            throw new AccessDeniedException("You cannot update this nutrition plan");
        }
        
        if (nutritionPlanDto.getTitle() != null) {
            plan.setTitle(nutritionPlanDto.getTitle());
        }
        
        if (nutritionPlanDto.getDescription() != null) {
            plan.setDescription(nutritionPlanDto.getDescription());
        }
        
        if (nutritionPlanDto.getDurationDays() != null) {
            plan.setDurationDays(nutritionPlanDto.getDurationDays());
        }
        
        if (nutritionPlanDto.getPrice() != null) {
            plan.setPrice(nutritionPlanDto.getPrice());
        }
        
        if (nutritionPlanDto.getIsActive() != null) {
            plan.setIsActive(nutritionPlanDto.getIsActive());
        }
        
        NutritionPlan updatedPlan = nutritionPlanRepository.save(plan);
        
        return new NutritionPlanDto(updatedPlan);
    }

    @Override
    @Transactional
    public void deleteNutritionPlan(Long id) {
        NutritionPlan plan = nutritionPlanRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Nutrition plan not found with id: " + id));
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        User currentUser = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        if (!plan.getNutritionist().getId().equals(currentUser.getId()) && 
                currentUser.getRole() != User.Role.ADMIN) {
            throw new AccessDeniedException("You cannot delete this nutrition plan");
        }
        
        List<UserNutritionPlan> activeUsers = userNutritionPlanRepository.findByPlanIdAndStatus(
                id, UserNutritionPlan.Status.ACTIVE);
        
        if (!activeUsers.isEmpty()) {
            throw new BadRequestException("Cannot delete a nutrition plan that has active users");
        }
        
        nutritionPlanRepository.delete(plan);
    }

    @Override
    public List<UserNutritionPlanDto> getUserNutritionPlans(Long userId) {
        return userNutritionPlanRepository.findByUserId(userId).stream()
                .map(UserNutritionPlanDto::new)
                .collect(Collectors.toList());
    }

    @Override
    public List<UserNutritionPlanDto> getUsersForNutritionPlan(Long planId) {
        return userNutritionPlanRepository.findByPlanId(planId).stream()
                .map(UserNutritionPlanDto::new)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public UserNutritionPlanDto purchaseNutritionPlan(Long userId, Long planId, Long paymentMethodId, String paymentAccountNumber, String paymentReference, String customerNotes) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        
        NutritionPlan plan = nutritionPlanRepository.findById(planId)
                .orElseThrow(() -> new ResourceNotFoundException("Nutrition plan not found with id: " + planId));
        
        if (!plan.getIsActive()) {
            throw new BadRequestException("This nutrition plan is not available for purchase");
        }
        
        Optional<UserNutritionPlan> existingPlan = userNutritionPlanRepository.findByUserIdAndPlanId(userId, planId);
        
        UserNutritionPlan savedUserPlan;
        
        if (existingPlan.isPresent()) {
            UserNutritionPlan userPlan = existingPlan.get();
            
            if (userPlan.getStatus() == UserNutritionPlan.Status.ACTIVE) {
                throw new BadRequestException("ALREADY_ENROLLED");
            }
            
            userPlan.setStatus(UserNutritionPlan.Status.ACTIVE);
            userPlan.setPurchaseDate(LocalDateTime.now());
            LocalDateTime newExpiryDate = LocalDateTime.now().plusDays(plan.getDurationDays());
            userPlan.setExpiryDate(newExpiryDate);
            
            savedUserPlan = userNutritionPlanRepository.save(userPlan);
            log.info("User {} re-enrolled in nutrition plan {}", userId, planId);
        } else {
            UserNutritionPlan userNutritionPlan = new UserNutritionPlan();
            userNutritionPlan.setUser(user);
            userNutritionPlan.setPlan(plan);
            userNutritionPlan.setPurchaseDate(LocalDateTime.now());
            LocalDateTime expiryDate = LocalDateTime.now().plusDays(plan.getDurationDays());
            userNutritionPlan.setExpiryDate(expiryDate);
            userNutritionPlan.setStatus(UserNutritionPlan.Status.ACTIVE);
            
            savedUserPlan = userNutritionPlanRepository.save(userNutritionPlan);
            log.info("User {} enrolled in nutrition plan {}", userId, planId);
        }
        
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
                .subtotal(plan.getPrice())
                .taxAmount(BigDecimal.ZERO)
                .shippingAmount(BigDecimal.ZERO)
                .totalAmount(plan.getPrice())
                .customerNotes(customerNotes)
                .items(new ArrayList<>())
                .build();

        orderRepository.save(order);
        log.info("Nutrition plan enrollment order created: {} for user: {} plan: {}", 
                 order.getOrderNumber(), userId, plan.getTitle());
        
        return new UserNutritionPlanDto(savedUserPlan);
    }

    @Override
    @Transactional
    public UserNutritionPlanDto updateUserNutritionPlanStatus(Long userId, Long planId, String status) {
        UserNutritionPlan userPlan = userNutritionPlanRepository.findByUserIdAndPlanId(userId, planId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User-nutrition plan association not found for user id: " + userId + " and plan id: " + planId));
        
        try {
            UserNutritionPlan.Status newStatus = UserNutritionPlan.Status.valueOf(status.toUpperCase());
            userPlan.setStatus(newStatus);
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid status: " + status);
        }
        
        UserNutritionPlan updatedUserPlan = userNutritionPlanRepository.save(userPlan);
        
        return new UserNutritionPlanDto(updatedUserPlan);
    }

    @Override
    public List<UserNutritionPlanDto> getClientsForNutritionist(Long nutritionistId) {
        log.info("Fetching clients for nutritionist {}", nutritionistId);
        
        List<NutritionPlan> plans = nutritionPlanRepository.findByNutritionistIdAndIsActiveTrue(nutritionistId);
        
        List<UserNutritionPlan> allClients = new ArrayList<>();
        for (NutritionPlan plan : plans) {
            List<UserNutritionPlan> planUsers = userNutritionPlanRepository.findByPlanId(plan.getId());
            allClients.addAll(planUsers);
        }
        
        return allClients.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    private UserNutritionPlanDto convertToDto(UserNutritionPlan userPlan) {
        return new UserNutritionPlanDto(userPlan);
    }

    @Override
    @Transactional
    public NutritionPlan deactivatePlan(Long id) {
        NutritionPlan plan = nutritionPlanRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Nutrition plan not found with id: " + id));
        
        plan.setIsActive(false);
        return nutritionPlanRepository.save(plan);
    }

    @Override
    @Transactional
    public NutritionPlan activatePlan(Long id) {
        NutritionPlan plan = nutritionPlanRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Nutrition plan not found with id: " + id));
        
        plan.setIsActive(true);
        return nutritionPlanRepository.save(plan);
    }

    private String generateOrderNumber() {
        return "ORD-" + System.currentTimeMillis();
    }
}