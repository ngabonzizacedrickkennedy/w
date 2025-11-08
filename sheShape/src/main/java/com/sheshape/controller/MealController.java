package com.sheshape.controller;

import com.sheshape.dto.MealDTO;
import com.sheshape.model.DailyMealPlan;
import com.sheshape.model.Meal;
import com.sheshape.model.UserNutritionProfile;
import com.sheshape.service.MealService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/meals")
@RequiredArgsConstructor
@Tag(name = "Meal Management", description = "APIs for meal library and nutrition profile management")
public class MealController {
    
    private final MealService mealService;
    
    // ========== MEAL CRUD OPERATIONS (NUTRITIONIST ONLY) ==========
    
    @PostMapping
    @PreAuthorize("hasRole('NUTRITIONIST') or hasRole('ADMIN')")
    @Operation(summary = "Create a new meal", description = "Nutritionists can create meals for the library")
    public ResponseEntity<Meal> createMeal(@RequestBody Meal meal, @RequestParam Long nutritionistId) {
        Meal createdMeal = mealService.createMeal(meal, nutritionistId);
        return new ResponseEntity<>(createdMeal, HttpStatus.CREATED);
    }
    
    @PutMapping("/{mealId}")
    @PreAuthorize("hasRole('NUTRITIONIST') or hasRole('ADMIN')")
    @Operation(summary = "Update an existing meal")
    public ResponseEntity<Meal> updateMeal(@PathVariable Long mealId, @RequestBody Meal meal) {
        Meal updatedMeal = mealService.updateMeal(mealId, meal);
        return ResponseEntity.ok(updatedMeal);
    }
    
    @DeleteMapping("/{mealId}")
    @PreAuthorize("hasRole('NUTRITIONIST') or hasRole('ADMIN')")
    @Operation(summary = "Delete a meal (soft delete)")
    public ResponseEntity<Map<String, String>> deleteMeal(@PathVariable Long mealId) {
        mealService.deleteMeal(mealId);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Meal deleted successfully");
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/{mealId}")
    @Operation(summary = "Get meal by ID")
    public ResponseEntity<Meal> getMealById(@PathVariable Long mealId) {
        Meal meal = mealService.getMealById(mealId);
        return ResponseEntity.ok(meal);
    }
    
    @GetMapping
    @Operation(summary = "Get all active meals")
    public ResponseEntity<List<Meal>> getAllMeals() {
        List<Meal> meals = mealService.getAllActiveMeals();
        return ResponseEntity.ok(meals);
    }
    
    @GetMapping("/diet/{dietType}")
    @Operation(summary = "Get meals by diet type")
    public ResponseEntity<List<Meal>> getMealsByDietType(@PathVariable Meal.DietType dietType) {
        List<Meal> meals = mealService.getMealsByDietType(dietType);
        return ResponseEntity.ok(meals);
    }
    
    @GetMapping("/meal-type/{mealType}")
    @Operation(summary = "Get meals by meal type (breakfast, lunch, dinner)")
    public ResponseEntity<List<Meal>> getMealsByMealType(@PathVariable Meal.MealType mealType) {
        List<Meal> meals = mealService.getMealsByMealType(mealType);
        return ResponseEntity.ok(meals);
    }
    
    @GetMapping("/search")
    @Operation(summary = "Search meals with filters")
    public ResponseEntity<List<Meal>> searchMeals(
        @RequestParam(required = false) String name,
        @RequestParam(required = false) Meal.DietType dietType,
        @RequestParam(required = false) Meal.MealType mealType
    ) {
        List<Meal> meals = mealService.searchMeals(name, dietType, mealType);
        return ResponseEntity.ok(meals);
    }
    
    @GetMapping("/nutritionist/{nutritionistId}")
@Operation(summary = "Get meals created by a specific nutritionist")
public ResponseEntity<List<MealDTO>> getMealsByNutritionist(@PathVariable Long nutritionistId) {
    List<Meal> meals = mealService.getMealsByNutritionist(nutritionistId);
    List<MealDTO> mealDTOs = meals.stream()
            .map(MealDTO::new)
            .collect(Collectors.toList());
    return ResponseEntity.ok(mealDTOs);
}
    
    @GetMapping("/{mealId}/rating")
    @Operation(summary = "Get average rating for a meal")
    public ResponseEntity<Map<String, Double>> getMealRating(@PathVariable Long mealId) {
        Double rating = mealService.getMealAverageRating(mealId);
        Map<String, Double> response = new HashMap<>();
        response.put("averageRating", rating);
        return ResponseEntity.ok(response);
    }
    
    // ========== USER NUTRITION PROFILE OPERATIONS ==========
    
    @PostMapping("/nutrition-profile")
    @Operation(summary = "Create or update user nutrition profile", description = "Users complete quiz to set dietary preferences")
    public ResponseEntity<UserNutritionProfile> createOrUpdateNutritionProfile(
        @RequestBody UserNutritionProfile profile,
        @RequestParam Long userId
    ) {
        UserNutritionProfile savedProfile = mealService.createOrUpdateNutritionProfile(profile, userId);
        return ResponseEntity.ok(savedProfile);
    }
    
    @GetMapping("/nutrition-profile/{userId}")
    @Operation(summary = "Get user's nutrition profile")
    public ResponseEntity<UserNutritionProfile> getNutritionProfile(@PathVariable Long userId) {
        UserNutritionProfile profile = mealService.getNutritionProfileByUserId(userId);
        return ResponseEntity.ok(profile);
    }
    
    @GetMapping("/nutrition-profile/{userId}/exists")
    @Operation(summary = "Check if user has a nutrition profile")
    public ResponseEntity<Map<String, Boolean>> hasNutritionProfile(@PathVariable Long userId) {
        boolean exists = mealService.hasNutritionProfile(userId);
        Map<String, Boolean> response = new HashMap<>();
        response.put("exists", exists);
        return ResponseEntity.ok(response);
    }
    
    // ========== DAILY MEAL PLAN OPERATIONS ==========
    
    @PostMapping("/daily-plan/generate")
    @Operation(summary = "Generate daily meal plan", description = "Automatically generates meal plans based on user profile")
    public ResponseEntity<List<DailyMealPlan>> generateDailyMealPlan(
        @RequestParam Long userId,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
        @RequestParam(required = false) Long nutritionPlanId
    ) {
        List<DailyMealPlan> plans = mealService.generateDailyMealPlan(userId, startDate, endDate, nutritionPlanId);
        return ResponseEntity.ok(plans);
    }
    
    @GetMapping("/daily-plan/{userId}")
    @Operation(summary = "Get user's daily meal plan for a specific date")
    public ResponseEntity<List<DailyMealPlan>> getDailyMealPlan(
        @PathVariable Long userId,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        List<DailyMealPlan> plans = mealService.getDailyMealPlan(userId, date);
        return ResponseEntity.ok(plans);
    }
    
    @GetMapping("/daily-plan/{userId}/today")
    @Operation(summary = "Get user's meal plan for today")
    public ResponseEntity<List<DailyMealPlan>> getTodaysMealPlan(@PathVariable Long userId) {
        List<DailyMealPlan> plans = mealService.getDailyMealPlan(userId, LocalDate.now());
        return ResponseEntity.ok(plans);
    }
    
    @GetMapping("/daily-plan/{userId}/range")
    @Operation(summary = "Get user's meal plan for a date range")
    public ResponseEntity<List<DailyMealPlan>> getMealPlanRange(
        @PathVariable Long userId,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        List<DailyMealPlan> plans = mealService.getMealPlanRange(userId, startDate, endDate);
        return ResponseEntity.ok(plans);
    }
    
    @PutMapping("/daily-plan/{dailyMealPlanId}/complete")
    @Operation(summary = "Mark a meal as completed")
    public ResponseEntity<DailyMealPlan> markMealAsCompleted(
        @PathVariable Long dailyMealPlanId,
        @RequestParam Long userId
    ) {
        DailyMealPlan completedPlan = mealService.markMealAsCompleted(dailyMealPlanId, userId);
        return ResponseEntity.ok(completedPlan);
    }
    
    @PostMapping("/daily-plan/{userId}/regenerate")
    @Operation(summary = "Regenerate meal plan for a date range")
    public ResponseEntity<Map<String, String>> regenerateMealPlan(
        @PathVariable Long userId,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        mealService.regenerateDailyMealPlan(userId, startDate, endDate);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Meal plan regenerated successfully");
        return ResponseEntity.ok(response);
    }
    
    // ========== STATISTICS ==========
    
    @GetMapping("/stats/{userId}/calories-today")
    @Operation(summary = "Get today's total calories consumed")
    public ResponseEntity<Map<String, Integer>> getTodayCalories(@PathVariable Long userId) {
        Integer calories = mealService.getTodayCaloriesConsumed(userId);
        Map<String, Integer> response = new HashMap<>();
        response.put("caloriesConsumed", calories);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/stats/{userId}/completed-meals")
    @Operation(summary = "Get completed meals count for a date range")
    public ResponseEntity<Map<String, Long>> getCompletedMealsCount(
        @PathVariable Long userId,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        Long count = mealService.getCompletedMealsCount(userId, startDate, endDate);
        Map<String, Long> response = new HashMap<>();
        response.put("completedMeals", count);
        return ResponseEntity.ok(response);
    }
}