package com.sheshape.repository;

import com.sheshape.model.DailyMealPlan;
import com.sheshape.model.Meal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface DailyMealPlanRepository extends JpaRepository<DailyMealPlan, Long> {
    
    List<DailyMealPlan> findByUser_IdAndPlanDate(Long userId, LocalDate planDate);
    
    List<DailyMealPlan> findByUser_IdAndPlanDateBetween(Long userId, LocalDate startDate, LocalDate endDate);
    
    List<DailyMealPlan> findByUser_IdAndPlanDateAndIsCompletedFalse(Long userId, LocalDate planDate);
    
   List<DailyMealPlan> findByUser_IdAndPlanDateAndMealType(Long userId, LocalDate planDate, Meal.MealType mealType);
    
    List<DailyMealPlan> findByNutritionPlan_Id(Long nutritionPlanId);
    
    @Query("SELECT COUNT(d) FROM DailyMealPlan d WHERE d.user.id = :userId " +
           "AND d.planDate BETWEEN :startDate AND :endDate AND d.isCompleted = true")
    Long countCompletedMeals(
        @Param("userId") Long userId,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate
    );
    
    @Query("SELECT d FROM DailyMealPlan d " +
           "LEFT JOIN FETCH d.meal m " +
           "LEFT JOIN FETCH d.user u " +
           "WHERE d.user.id = :userId AND d.planDate = :planDate " +
           "ORDER BY d.mealType")
    List<DailyMealPlan> findDailyPlanOrdered(
        @Param("userId") Long userId,
        @Param("planDate") LocalDate planDate
    );
    
    void deleteByUser_IdAndPlanDateBetween(Long userId, LocalDate startDate, LocalDate endDate);
    
}