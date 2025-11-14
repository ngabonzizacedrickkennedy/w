package com.sheshape.service;

import com.sheshape.model.DailyMealPlan;
import com.sheshape.model.Meal;
import com.sheshape.model.MealLog;
import com.sheshape.model.UserNutritionProfile;

import java.time.LocalDate;
import java.util.List;

public interface MealService {
    
    // Meal CRUD operations
    Meal createMeal(Meal meal, Long nutritionistId);
    
    Meal updateMeal(Long mealId, Meal meal);
    
    void deleteMeal(Long mealId);
    
    Meal getMealById(Long mealId);
    
    List<Meal> getAllActiveMeals();
    
    List<Meal> getMealsByDietType(Meal.DietType dietType);
    
    List<Meal> getMealsByMealType(Meal.MealType mealType);
    
    List<Meal> getMealsByDietAndMealType(Meal.DietType dietType, Meal.MealType mealType);
    
    List<Meal> getMealsByNutritionist(Long nutritionistId);
    
    List<Meal> searchMeals(String name, Meal.DietType dietType, Meal.MealType mealType);
    
    // User Nutrition Profile operations
    UserNutritionProfile createOrUpdateNutritionProfile(UserNutritionProfile profile, Long userId);
    
    UserNutritionProfile getNutritionProfileByUserId(Long userId);
    
    boolean hasNutritionProfile(Long userId);
    
    // Daily Meal Plan generation and management
    List<DailyMealPlan> generateDailyMealPlan(Long userId, LocalDate startDate, LocalDate endDate, Long nutritionPlanId);
    
    List<DailyMealPlan> getDailyMealPlan(Long userId, LocalDate date);
    
    List<DailyMealPlan> getMealPlanRange(Long userId, LocalDate startDate, LocalDate endDate);
    
    DailyMealPlan markMealAsCompleted(Long dailyMealPlanId, Long userId);
    
    void regenerateDailyMealPlan(Long userId, LocalDate startDate, LocalDate endDate);
    
    // Meal Log operations
    MealLog logMeal(Long userId, Long mealId, Double servings, Integer rating, String notes);
    
    MealLog logMealFromPlan(Long userId, Long dailyMealPlanId, Integer rating, String notes);
    
    List<MealLog> getUserMealLogs(Long userId);
    
    List<MealLog> getUserMealLogsByDateRange(Long userId, LocalDate startDate, LocalDate endDate);
    
    List<MealLog> getTodaysMealLogs(Long userId);
    
    // Statistics and analytics
    Integer getTodayCaloriesConsumed(Long userId);
    
    Long getCompletedMealsCount(Long userId, LocalDate startDate, LocalDate endDate);
    
    Double getMealAverageRating(Long mealId);
    DailyMealPlan assignMealToUser(Long userId, Long mealId, LocalDate planDate, Long nutritionPlanId, Meal.MealType mealType);
    
    void removeMealFromPlan(Long dailyMealPlanId);
    DailyMealPlan updateMealInPlan(Long dailyMealPlanId, Long newMealId, Meal.MealType newMealType);
}