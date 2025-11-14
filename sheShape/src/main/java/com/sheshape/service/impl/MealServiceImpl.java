package com.sheshape.service.impl;

import com.sheshape.exception.ResourceNotFoundException;
import com.sheshape.model.*;
import com.sheshape.repository.*;
import com.sheshape.service.MealService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class MealServiceImpl implements MealService {
    
    private final MealRepository mealRepository;
    private final UserNutritionProfileRepository nutritionProfileRepository;
    private final DailyMealPlanRepository dailyMealPlanRepository;
    private final MealLogRepository mealLogRepository;
    private final UserRepository userRepository;
    private final NutritionPlanRepository nutritionPlanRepository;
    
    // ========== MEAL CRUD OPERATIONS ==========
    
    @Override
    @Transactional
    public Meal createMeal(Meal meal, Long nutritionistId) {
        User nutritionist = userRepository.findById(nutritionistId)
            .orElseThrow(() -> new RuntimeException("Nutritionist not found with id: " + nutritionistId));
        
        meal.setCreatedBy(nutritionist);
        meal.setIsActive(true);
        
        log.info("Creating new meal: {} by nutritionist: {}", meal.getName(), nutritionist.getEmail());
        return mealRepository.save(meal);
    }
    
    @Override
    @Transactional
    public Meal updateMeal(Long mealId, Meal mealDetails) {
        Meal meal = mealRepository.findById(mealId)
            .orElseThrow(() -> new RuntimeException("Meal not found with id: " + mealId));
        
        meal.setName(mealDetails.getName());
        meal.setDescription(mealDetails.getDescription());
        meal.setImageUrl(mealDetails.getImageUrl());
        meal.setMealType(mealDetails.getMealType());
        meal.setDietType(mealDetails.getDietType());
        meal.setCalories(mealDetails.getCalories());
        meal.setProtein(mealDetails.getProtein());
        meal.setCarbs(mealDetails.getCarbs());
        meal.setFats(mealDetails.getFats());
        meal.setPrepTime(mealDetails.getPrepTime());
        meal.setCookTime(mealDetails.getCookTime());
        meal.setServings(mealDetails.getServings());
        meal.setIngredients(mealDetails.getIngredients());
        meal.setInstructions(mealDetails.getInstructions());
        meal.setAllergens(mealDetails.getAllergens());
        meal.setTags(mealDetails.getTags());
        
        log.info("Updated meal: {}", meal.getName());
        return mealRepository.save(meal);
    }
    
    @Override
    @Transactional
    public void deleteMeal(Long mealId) {
        Meal meal = mealRepository.findById(mealId)
            .orElseThrow(() -> new RuntimeException("Meal not found with id: " + mealId));
        
        meal.setIsActive(false);
        mealRepository.save(meal);
        log.info("Soft deleted meal: {}", meal.getName());
    }
    
    @Override
    public Meal getMealById(Long mealId) {
        return mealRepository.findById(mealId)
            .orElseThrow(() -> new RuntimeException("Meal not found with id: " + mealId));
    }
    
    @Override
    public List<Meal> getAllActiveMeals() {
        return mealRepository.findByIsActiveTrue();
    }
    
    @Override
    public List<Meal> getMealsByDietType(Meal.DietType dietType) {
        return mealRepository.findByDietTypeAndIsActiveTrue(dietType);
    }
    
    @Override
    public List<Meal> getMealsByMealType(Meal.MealType mealType) {
        return mealRepository.findByMealTypeAndIsActiveTrue(mealType);
    }
    
    @Override
    public List<Meal> getMealsByDietAndMealType(Meal.DietType dietType, Meal.MealType mealType) {
        return mealRepository.findByDietTypeAndMealTypeAndIsActiveTrue(dietType, mealType);
    }
    
    @Override
    public List<Meal> getMealsByNutritionist(Long nutritionistId) {
        return mealRepository.findByCreatedBy_IdAndIsActiveTrue(nutritionistId);
    }
    
    @Override
    public List<Meal> searchMeals(String name, Meal.DietType dietType, Meal.MealType mealType) {
        return mealRepository.searchMeals(name, dietType, mealType);
    }
    
    // ========== USER NUTRITION PROFILE OPERATIONS ==========
    
    @Override
    @Transactional
    public UserNutritionProfile createOrUpdateNutritionProfile(UserNutritionProfile profile, Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        
        Optional<UserNutritionProfile> existingProfile = nutritionProfileRepository.findByUser_Id(userId);
        
        if (existingProfile.isPresent()) {
            UserNutritionProfile existing = existingProfile.get();
            existing.setDietType(profile.getDietType());
            existing.setNutritionGoal(profile.getNutritionGoal());
            existing.setDailyCalorieTarget(profile.getDailyCalorieTarget());
            existing.setDailyProteinTarget(profile.getDailyProteinTarget());
            existing.setDailyCarbsTarget(profile.getDailyCarbsTarget());
            existing.setDailyFatsTarget(profile.getDailyFatsTarget());
            existing.setAllergens(profile.getAllergens());
            existing.setFoodDislikes(profile.getFoodDislikes());
            existing.setMealsPerDay(profile.getMealsPerDay());
            existing.setIncludeSnacks(profile.getIncludeSnacks());
            existing.setActivityLevel(profile.getActivityLevel());
            existing.setHeightCm(profile.getHeightCm());
            existing.setCurrentWeightKg(profile.getCurrentWeightKg());
            existing.setTargetWeightKg(profile.getTargetWeightKg());
            existing.setAge(profile.getAge());
            existing.setGender(profile.getGender());
            
            log.info("Updated nutrition profile for user: {}", user.getEmail());
            return nutritionProfileRepository.save(existing);
        } else {
            profile.setUser(user);
            profile.setIsActive(true);
            
            log.info("Created nutrition profile for user: {}", user.getEmail());
            return nutritionProfileRepository.save(profile);
        }
    }
    
    @Override
    public UserNutritionProfile getNutritionProfileByUserId(Long userId) {
        return nutritionProfileRepository.findByUser_IdAndIsActiveTrue(userId)
            .orElseThrow(() -> new RuntimeException("Nutrition profile not found for user id: " + userId));
    }
    
    @Override
    public boolean hasNutritionProfile(Long userId) {
        return nutritionProfileRepository.existsByUser_Id(userId);
    }
    
    // ========== DAILY MEAL PLAN GENERATION ==========
    
    @Override
    @Transactional
    public List<DailyMealPlan> generateDailyMealPlan(Long userId, LocalDate startDate, LocalDate endDate, Long nutritionPlanId) {
        log.info("Generating daily meal plan for user {} from {} to {}", userId, startDate, endDate);
        
        // Get user's nutrition profile
        UserNutritionProfile profile = getNutritionProfileByUserId(userId);
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        NutritionPlan nutritionPlan = null;
        if (nutritionPlanId != null) {
            nutritionPlan = nutritionPlanRepository.findById(nutritionPlanId)
                .orElseThrow(() -> new RuntimeException("Nutrition plan not found"));
        }
        
        // Delete existing meal plans in this date range to avoid duplicates
        dailyMealPlanRepository.deleteByUser_IdAndPlanDateBetween(userId, startDate, endDate);
        
        List<DailyMealPlan> generatedPlans = new ArrayList<>();
        
        // Calculate calorie distribution per meal
        int mealsPerDay = profile.getMealsPerDay();
        int dailyCalories = profile.getDailyCalorieTarget();
        
        Map<Meal.MealType, Integer> calorieDistribution = calculateCalorieDistribution(mealsPerDay, dailyCalories, profile.getIncludeSnacks());
        
        // Generate plan for each day
        LocalDate currentDate = startDate;
        while (!currentDate.isAfter(endDate)) {
            List<DailyMealPlan> dayPlans = generateSingleDayPlan(
                user, 
                profile, 
                currentDate, 
                calorieDistribution,
                nutritionPlan
            );
            generatedPlans.addAll(dayPlans);
            currentDate = currentDate.plusDays(1);
        }
        
        log.info("Generated {} meal plans for user {}", generatedPlans.size(), userId);
        return dailyMealPlanRepository.saveAll(generatedPlans);
    }
    
    private List<DailyMealPlan> generateSingleDayPlan(
        User user,
        UserNutritionProfile profile,
        LocalDate date,
        Map<Meal.MealType, Integer> calorieDistribution,
        NutritionPlan nutritionPlan
    ) {
        List<DailyMealPlan> dayPlans = new ArrayList<>();
        List<String> allergens = profile.getAllergens() != null ? profile.getAllergens() : new ArrayList<>();
        
        for (Map.Entry<Meal.MealType, Integer> entry : calorieDistribution.entrySet()) {
            Meal.MealType mealType = entry.getKey();
            Integer targetCalories = entry.getValue();
            
            // Find compatible meals
            int minCalories = (int) (targetCalories * 0.8); // 20% tolerance
            int maxCalories = (int) (targetCalories * 1.2);
            
            List<Meal> compatibleMeals = mealRepository.findCompatibleMeals(
                profile.getDietType(),
                mealType,
                minCalories,
                maxCalories,
                allergens
            );
            
            if (compatibleMeals.isEmpty()) {
                log.warn("No compatible meals found for {} on {}", mealType, date);
                continue;
            }
            
            // Randomly select a meal (you can implement more sophisticated selection logic)
            Meal selectedMeal = compatibleMeals.get(new Random().nextInt(compatibleMeals.size()));
            
            // Create daily meal plan entry
            DailyMealPlan plan = new DailyMealPlan();
            plan.setUser(user);
            plan.setMeal(selectedMeal);
            plan.setPlanDate(date);
            plan.setMealType(mealType);
            plan.setNutritionPlan(nutritionPlan);
            plan.setIsCompleted(false);
            plan.setCaloriesTarget(targetCalories);
            plan.setProteinTarget(calculateMacroTarget(profile.getDailyProteinTarget(), mealType, calorieDistribution.size()));
            plan.setCarbsTarget(calculateMacroTarget(profile.getDailyCarbsTarget(), mealType, calorieDistribution.size()));
            plan.setFatsTarget(calculateMacroTarget(profile.getDailyFatsTarget(), mealType, calorieDistribution.size()));
            
            dayPlans.add(plan);
        }
        
        return dayPlans;
    }
    
    private Map<Meal.MealType, Integer> calculateCalorieDistribution(int mealsPerDay, int dailyCalories, boolean includeSnacks) {
        Map<Meal.MealType, Integer> distribution = new LinkedHashMap<>();
        
        if (mealsPerDay == 3) {
            // Traditional 3 meals: Breakfast 25%, Lunch 35%, Dinner 40%
            distribution.put(Meal.MealType.BREAKFAST, (int) (dailyCalories * 0.25));
            distribution.put(Meal.MealType.LUNCH, (int) (dailyCalories * 0.35));
            distribution.put(Meal.MealType.DINNER, (int) (dailyCalories * 0.40));
        } else if (mealsPerDay == 4) {
            // 4 meals including snack
            distribution.put(Meal.MealType.BREAKFAST, (int) (dailyCalories * 0.25));
            distribution.put(Meal.MealType.LUNCH, (int) (dailyCalories * 0.30));
            distribution.put(Meal.MealType.SNACK, (int) (dailyCalories * 0.15));
            distribution.put(Meal.MealType.DINNER, (int) (dailyCalories * 0.30));
        } else {
            // Default equal distribution
            int caloriesPerMeal = dailyCalories / mealsPerDay;
            distribution.put(Meal.MealType.BREAKFAST, caloriesPerMeal);
            distribution.put(Meal.MealType.LUNCH, caloriesPerMeal);
            distribution.put(Meal.MealType.DINNER, caloriesPerMeal);
        }
        
        if (includeSnacks && !distribution.containsKey(Meal.MealType.SNACK)) {
            distribution.put(Meal.MealType.SNACK, (int) (dailyCalories * 0.10));
        }
        
        return distribution;
    }
    
    private Double calculateMacroTarget(Double dailyTarget, Meal.MealType mealType, int totalMeals) {
        if (dailyTarget == null) return null;
        
        // Simple equal distribution - can be made more sophisticated
        return dailyTarget / totalMeals;
    }
    
    @Override
    public List<DailyMealPlan> getDailyMealPlan(Long userId, LocalDate date) {
        log.info("=== FETCHING DAILY MEAL PLAN ===");
        log.info("User ID: {}", userId);
        log.info("Date requested: {}", date);
        log.info("Current server date: {}", LocalDate.now());
        
        List<DailyMealPlan> plans = dailyMealPlanRepository.findDailyPlanOrdered(userId, date);
        log.info("Found {} meal plans for user {} on date {}", plans.size(), userId, date);
        
        if (plans.isEmpty()) {
            log.warn("NO PLANS FOUND! Debugging...");
            
            // Check if user exists
            boolean userExists = userRepository.existsById(userId);
            log.warn("User {} exists: {}", userId, userExists);
            
            // Check all plans for this user
            List<DailyMealPlan> allUserPlans = dailyMealPlanRepository.findByUser_IdAndPlanDateBetween(
                userId, date.minusDays(30), date.plusDays(30)
            );
            log.warn("User has {} total plans within 30 days", allUserPlans.size());
            
            if (!allUserPlans.isEmpty()) {
                log.warn("Available dates for this user:");
                allUserPlans.forEach(p -> log.warn("  - Plan ID: {}, Date: {}, MealType: {}, Meal: {}", 
                    p.getId(), p.getPlanDate(), p.getMealType(), 
                    p.getMeal() != null ? p.getMeal().getName() : "NULL"));
            }
            
            // Check if ANY plans exist for the requested date (any user)
            List<DailyMealPlan> allPlansForDate = dailyMealPlanRepository.findAll().stream()
                .filter(p -> p.getPlanDate().equals(date))
                .collect(Collectors.toList());
            log.warn("Total plans in DB for date {}: {}", date, allPlansForDate.size());
        }
        
        return plans;
    }
    
    @Override
    public List<DailyMealPlan> getMealPlanRange(Long userId, LocalDate startDate, LocalDate endDate) {
        return dailyMealPlanRepository.findByUser_IdAndPlanDateBetween(userId, startDate, endDate);
    }
    
    @Override
    @Transactional
    public DailyMealPlan markMealAsCompleted(Long dailyMealPlanId, Long userId) {
        DailyMealPlan plan = dailyMealPlanRepository.findById(dailyMealPlanId)
            .orElseThrow(() -> new RuntimeException("Daily meal plan not found"));
        
        if (!plan.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized: This meal plan belongs to another user");
        }
        
        plan.setIsCompleted(true);
        plan.setCompletedAt(LocalDateTime.now());
        
        log.info("Marked meal plan {} as completed for user {}", dailyMealPlanId, userId);
        return dailyMealPlanRepository.save(plan);
    }
    
    @Override
    @Transactional
    public void regenerateDailyMealPlan(Long userId, LocalDate startDate, LocalDate endDate) {
        log.info("Regenerating meal plan for user {} from {} to {}", userId, startDate, endDate);
        
        // Delete existing plans
        dailyMealPlanRepository.deleteByUser_IdAndPlanDateBetween(userId, startDate, endDate);
        
        // Generate new plans
        generateDailyMealPlan(userId, startDate, endDate, null);
    }
    
    // ========== MEAL LOG OPERATIONS ==========
    
    @Override
    @Transactional
    public MealLog logMeal(Long userId, Long mealId, Double servings, Integer rating, String notes) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        Meal meal = getMealById(mealId);
        
        MealLog log = new MealLog();
        log.setUser(user);
        log.setMeal(meal);
        log.setServingsConsumed(servings);
        log.setCaloriesConsumed((int) (meal.getCalories() * servings));
        log.setProteinConsumed(meal.getProtein() * servings);
        log.setCarbsConsumed(meal.getCarbs() * servings);
        log.setFatsConsumed(meal.getFats() * servings);
        log.setRating(rating);
        log.setNotes(notes);
        log.setMealType(meal.getMealType());
        
        return mealLogRepository.save(log);
    }
    
    @Override
    @Transactional
    public MealLog logMealFromPlan(Long userId, Long dailyMealPlanId, Integer rating, String notes) {
        DailyMealPlan plan = dailyMealPlanRepository.findById(dailyMealPlanId)
            .orElseThrow(() -> new RuntimeException("Daily meal plan not found"));
        
        if (!plan.getUser().getId().equals(userId)) {
            throw new RuntimeException("Unauthorized: This meal plan belongs to another user");
        }
        
        // Mark plan as completed
        plan.setIsCompleted(true);
        plan.setCompletedAt(LocalDateTime.now());
        dailyMealPlanRepository.save(plan);
        
        // Create meal log
        Meal meal = plan.getMeal();
        User user = plan.getUser();
        
        MealLog log = new MealLog();
        log.setUser(user);
        log.setMeal(meal);
        log.setDailyMealPlan(plan);
        log.setServingsConsumed(1.0);
        log.setCaloriesConsumed(meal.getCalories());
        log.setProteinConsumed(meal.getProtein());
        log.setCarbsConsumed(meal.getCarbs());
        log.setFatsConsumed(meal.getFats());
        log.setRating(rating);
        log.setNotes(notes);
        log.setMealType(meal.getMealType());
        
        return mealLogRepository.save(log);
    }
    
    @Override
    public List<MealLog> getUserMealLogs(Long userId) {
        return mealLogRepository.findByUser_IdOrderByConsumedAtDesc(userId);
    }
    
    @Override
    public List<MealLog> getUserMealLogsByDateRange(Long userId, LocalDate startDate, LocalDate endDate) {
        LocalDateTime startDateTime = startDate.atStartOfDay();
        LocalDateTime endDateTime = endDate.atTime(LocalTime.MAX);
        return mealLogRepository.findByUser_IdAndConsumedAtBetween(userId, startDateTime, endDateTime);
    }
    
    @Override
    public List<MealLog> getTodaysMealLogs(Long userId) {
        return mealLogRepository.findTodaysMealLogs(userId);
    }
    
    // ========== STATISTICS AND ANALYTICS ==========
    
    @Override
    public Integer getTodayCaloriesConsumed(Long userId) {
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime endOfDay = LocalDate.now().atTime(LocalTime.MAX);
        
        Integer calories = mealLogRepository.sumCaloriesByUserAndDateRange(userId, startOfDay, endOfDay);
        return calories != null ? calories : 0;
    }
    
    @Override
    public Long getCompletedMealsCount(Long userId, LocalDate startDate, LocalDate endDate) {
        return dailyMealPlanRepository.countCompletedMeals(userId, startDate, endDate);
    }
    
    @Override
    public Double getMealAverageRating(Long mealId) {
        Double rating = mealLogRepository.getAverageRatingForMeal(mealId);
        return rating != null ? rating : 0.0;
    }
    @Override
@Transactional
public DailyMealPlan assignMealToUser(Long userId, Long mealId, LocalDate planDate, Long nutritionPlanId, Meal.MealType mealType) {
    log.info("Assigning meal {} to user {} for date {} with meal type {}", mealId, userId, planDate, mealType);
    
    User user = userRepository.findById(userId)
        .orElseThrow(() -> new RuntimeException("User not found"));
    
    Meal meal = getMealById(mealId);
    
    NutritionPlan nutritionPlan = nutritionPlanRepository.findById(nutritionPlanId)
        .orElseThrow(() -> new RuntimeException("Nutrition plan not found"));
    
    // Check if meal already assigned for this date and meal type
    List<DailyMealPlan> existing = dailyMealPlanRepository
        .findByUser_IdAndPlanDateAndMealType(userId, planDate, mealType);
    
    if (!existing.isEmpty()) {
        // Update existing
        DailyMealPlan existingPlan = existing.get(0);
        existingPlan.setMeal(meal);
        existingPlan.setCaloriesTarget(meal.getCalories());
        existingPlan.setProteinTarget(meal.getProtein());
        existingPlan.setCarbsTarget(meal.getCarbs());
        existingPlan.setFatsTarget(meal.getFats());
        log.info("Updated existing meal plan {} with new meal", existingPlan.getId());
        return dailyMealPlanRepository.save(existingPlan);
    }
    
    // Create new
    DailyMealPlan dailyPlan = new DailyMealPlan();
    dailyPlan.setUser(user);
    dailyPlan.setMeal(meal);
    dailyPlan.setPlanDate(planDate);
    dailyPlan.setMealType(mealType); // ✅ Use the selected meal type from UI
    dailyPlan.setNutritionPlan(nutritionPlan);
    dailyPlan.setIsCompleted(false);
    dailyPlan.setCaloriesTarget(meal.getCalories());
    dailyPlan.setProteinTarget(meal.getProtein());
    dailyPlan.setCarbsTarget(meal.getCarbs());
    dailyPlan.setFatsTarget(meal.getFats());
    
    log.info("Created new meal plan for user {} on {}", userId, planDate);
    return dailyMealPlanRepository.save(dailyPlan);
}
    
    @Override
    @Transactional
    public void removeMealFromPlan(Long dailyMealPlanId) {
        log.info("Removing meal plan {}", dailyMealPlanId);
        dailyMealPlanRepository.deleteById(dailyMealPlanId);
    }
    @Override
@Transactional
public DailyMealPlan updateMealInPlan(Long dailyMealPlanId, Long newMealId, Meal.MealType newMealType) {
    DailyMealPlan dailyMealPlan = dailyMealPlanRepository.findById(dailyMealPlanId)
            .orElseThrow(() -> new ResourceNotFoundException("Daily meal plan not found with id: " + dailyMealPlanId));
    
    Meal newMeal = mealRepository.findById(newMealId)
            .orElseThrow(() -> new ResourceNotFoundException("Meal not found with id: " + newMealId));
    
    dailyMealPlan.setMeal(newMeal);
    dailyMealPlan.setMealType(newMealType);
    
    return dailyMealPlanRepository.save(dailyMealPlan);
}
    
}