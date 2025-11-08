package com.sheshape.controller;

import com.sheshape.dto.UserNutritionPlanDto;
import com.sheshape.service.NutritionPlanService;
import com.sheshape.service.MealService;
import com.sheshape.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/nutritionist")
@RequiredArgsConstructor
@PreAuthorize("hasRole('NUTRITIONIST') or hasRole('ADMIN')")
public class NutritionistController {

    private final NutritionPlanService nutritionPlanService;
    private final MealService mealService;
    private final UserService userService;

    @GetMapping("/clients")
    public ResponseEntity<List<UserNutritionPlanDto>> getNutritionistClients() {
        Long nutritionistId = userService.getCurrentUser().getId();
        
        // Get all plans by this nutritionist
        var plans = nutritionPlanService.getNutritionPlansByNutritionist(nutritionistId);
        
        // Collect all clients from all plans
        List<UserNutritionPlanDto> allClients = new ArrayList<>();
        for (var plan : plans) {
            List<UserNutritionPlanDto> planClients = nutritionPlanService.getUsersForNutritionPlan(plan.getId());
            allClients.addAll(planClients);
        }
        
        // Remove duplicates based on userId and sort by purchase date
        Map<Long, UserNutritionPlanDto> uniqueClients = new LinkedHashMap<>();
        allClients.stream()
                .sorted(Comparator.comparing(UserNutritionPlanDto::getPurchaseDate).reversed())
                .forEach(client -> uniqueClients.putIfAbsent(client.getUserId(), client));
        
        return ResponseEntity.ok(new ArrayList<>(uniqueClients.values()));
    }

    @GetMapping("/analytics")
    public ResponseEntity<Map<String, Object>> getNutritionistAnalytics() {
        Long nutritionistId = userService.getCurrentUser().getId();
        
        // Get all plans by this nutritionist
        var plans = nutritionPlanService.getNutritionPlansByNutritionist(nutritionistId);
        
        // Initialize analytics data
        Map<String, Object> analytics = new HashMap<>();
        
        // Basic stats
        int totalPlans = plans.size();
        int activePlans = (int) plans.stream().filter(p -> p.getIsActive()).count();
        
        // Get all clients across all plans
        List<UserNutritionPlanDto> allClients = new ArrayList<>();
        BigDecimal totalRevenue = BigDecimal.ZERO;
        int activeSubscribers = 0;
        
        for (var plan : plans) {
            List<UserNutritionPlanDto> planClients = nutritionPlanService.getUsersForNutritionPlan(plan.getId());
            allClients.addAll(planClients);
            
            // Calculate revenue from active subscriptions
            long activeClientsForPlan = planClients.stream()
                    .filter(c -> "ACTIVE".equals(c.getStatus()))
                    .count();
            
            activeSubscribers += activeClientsForPlan;
            totalRevenue = totalRevenue.add(
                    plan.getPrice().multiply(BigDecimal.valueOf(activeClientsForPlan))
            );
        }
        
        // Get total meals created
        int totalMeals = mealService.getMealsByNutritionist(nutritionistId).size();
        
        // Calculate growth trends (last 6 months)
        List<Map<String, Object>> monthlyGrowth = calculateMonthlyGrowth(allClients);
        
        // Plan performance
        List<Map<String, Object>> planPerformance = calculatePlanPerformance(plans);
        
        // Client status distribution
        Map<String, Long> clientStatusDistribution = allClients.stream()
                .collect(Collectors.groupingBy(
                        UserNutritionPlanDto::getStatus,
                        Collectors.counting()
                ));
        
        // Populate analytics response
        analytics.put("totalPlans", totalPlans);
        analytics.put("activePlans", activePlans);
        analytics.put("totalSubscribers", activeSubscribers);
        analytics.put("totalMeals", totalMeals);
        analytics.put("totalRevenue", totalRevenue);
        analytics.put("monthlyGrowth", monthlyGrowth);
        analytics.put("planPerformance", planPerformance);
        analytics.put("clientStatusDistribution", clientStatusDistribution);
        
        return ResponseEntity.ok(analytics);
    }
    
    private List<Map<String, Object>> calculateMonthlyGrowth(List<UserNutritionPlanDto> clients) {
        List<Map<String, Object>> monthlyGrowth = new ArrayList<>();
        
        // Get last 6 months
        LocalDate now = LocalDate.now();
        for (int i = 5; i >= 0; i--) {
            YearMonth month = YearMonth.from(now.minusMonths(i));
            
            long newClients = clients.stream()
                    .filter(c -> {
                        LocalDateTime purchaseDateTime = c.getPurchaseDate();
                        if (purchaseDateTime == null) return false;
                        LocalDate purchaseDate = purchaseDateTime.toLocalDate();
                        return YearMonth.from(purchaseDate).equals(month);
                    })
                    .count();
            
            Map<String, Object> monthData = new HashMap<>();
            monthData.put("month", month.toString());
            monthData.put("newClients", newClients);
            monthlyGrowth.add(monthData);
        }
        
        return monthlyGrowth;
    }
    
    private List<Map<String, Object>> calculatePlanPerformance(List<com.sheshape.dto.NutritionPlanDto> plans) {
        List<Map<String, Object>> performance = new ArrayList<>();
        
        for (var plan : plans) {
            List<UserNutritionPlanDto> planClients = nutritionPlanService.getUsersForNutritionPlan(plan.getId());
            
            long activeCount = planClients.stream()
                    .filter(c -> "ACTIVE".equals(c.getStatus()))
                    .count();
            
            BigDecimal planRevenue = plan.getPrice()
                    .multiply(BigDecimal.valueOf(activeCount));
            
            Map<String, Object> planData = new HashMap<>();
            planData.put("planId", plan.getId());
            planData.put("planTitle", plan.getTitle());
            planData.put("subscribers", activeCount);
            planData.put("revenue", planRevenue);
            planData.put("isActive", plan.getIsActive());
            
            performance.add(planData);
        }
        
        // Sort by subscribers descending
        performance.sort((a, b) -> 
                Long.compare((Long) b.get("subscribers"), (Long) a.get("subscribers"))
        );
        
        return performance;
    }
}