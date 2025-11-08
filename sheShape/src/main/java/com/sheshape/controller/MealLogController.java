package com.sheshape.controller;

import com.sheshape.model.MealLog;
import com.sheshape.service.MealService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/meal-logs")
@RequiredArgsConstructor
@Tag(name = "Meal Logging", description = "APIs for tracking meal consumption")
public class MealLogController {
    
    private final MealService mealService;
    
    @PostMapping
    @Operation(summary = "Log a meal consumption", description = "Manually log a meal that was consumed")
    public ResponseEntity<MealLog> logMeal(
        @RequestParam Long userId,
        @RequestParam Long mealId,
        @RequestParam(defaultValue = "1.0") Double servings,
        @RequestParam(required = false) Integer rating,
        @RequestParam(required = false) String notes
    ) {
        MealLog log = mealService.logMeal(userId, mealId, servings, rating, notes);
        return new ResponseEntity<>(log, HttpStatus.CREATED);
    }
    
    @PostMapping("/from-plan")
    @Operation(summary = "Log meal from daily plan", description = "Mark a planned meal as eaten and create log")
    public ResponseEntity<MealLog> logMealFromPlan(
        @RequestParam Long userId,
        @RequestParam Long dailyMealPlanId,
        @RequestParam(required = false) Integer rating,
        @RequestParam(required = false) String notes
    ) {
        MealLog log = mealService.logMealFromPlan(userId, dailyMealPlanId, rating, notes);
        return new ResponseEntity<>(log, HttpStatus.CREATED);
    }
    
    @GetMapping("/{userId}")
    @Operation(summary = "Get all meal logs for a user")
    public ResponseEntity<List<MealLog>> getUserMealLogs(@PathVariable Long userId) {
        List<MealLog> logs = mealService.getUserMealLogs(userId);
        return ResponseEntity.ok(logs);
    }
    
    @GetMapping("/{userId}/today")
    @Operation(summary = "Get today's meal logs for a user")
    public ResponseEntity<List<MealLog>> getTodaysMealLogs(@PathVariable Long userId) {
        List<MealLog> logs = mealService.getTodaysMealLogs(userId);
        return ResponseEntity.ok(logs);
    }
    
    @GetMapping("/{userId}/range")
    @Operation(summary = "Get meal logs for a date range")
    public ResponseEntity<List<MealLog>> getMealLogsByDateRange(
        @PathVariable Long userId,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        List<MealLog> logs = mealService.getUserMealLogsByDateRange(userId, startDate, endDate);
        return ResponseEntity.ok(logs);
    }
    
    @GetMapping("/{userId}/summary")
    @Operation(summary = "Get meal logging summary for today")
    public ResponseEntity<Map<String, Object>> getTodaysSummary(@PathVariable Long userId) {
        List<MealLog> todaysLogs = mealService.getTodaysMealLogs(userId);
        Integer todayCalories = mealService.getTodayCaloriesConsumed(userId);
        
        int totalProtein = todaysLogs.stream()
            .mapToInt(log -> log.getProteinConsumed().intValue())
            .sum();
        
        int totalCarbs = todaysLogs.stream()
            .mapToInt(log -> log.getCarbsConsumed().intValue())
            .sum();
        
        int totalFats = todaysLogs.stream()
            .mapToInt(log -> log.getFatsConsumed().intValue())
            .sum();
        
        Map<String, Object> summary = new HashMap<>();
        summary.put("totalMeals", todaysLogs.size());
        summary.put("totalCalories", todayCalories);
        summary.put("totalProtein", totalProtein);
        summary.put("totalCarbs", totalCarbs);
        summary.put("totalFats", totalFats);
        summary.put("meals", todaysLogs);
        
        return ResponseEntity.ok(summary);
    }
}