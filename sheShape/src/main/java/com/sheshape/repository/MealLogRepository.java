package com.sheshape.repository;

import com.sheshape.model.MealLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface MealLogRepository extends JpaRepository<MealLog, Long> {
    
    List<MealLog> findByUser_IdOrderByConsumedAtDesc(Long userId);
    
    List<MealLog> findByUser_IdAndConsumedAtBetween(Long userId, LocalDateTime startDate, LocalDateTime endDate);
    
    List<MealLog> findByMeal_Id(Long mealId);
    
    @Query("SELECT SUM(m.caloriesConsumed) FROM MealLog m WHERE m.user.id = :userId " +
           "AND m.consumedAt BETWEEN :startDate AND :endDate")
    Integer sumCaloriesByUserAndDateRange(
        @Param("userId") Long userId,
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate
    );
    
     @Query("SELECT m FROM MealLog m WHERE m.user.id = :userId " +
           "AND CAST(m.consumedAt AS date) = CURRENT_DATE ORDER BY m.consumedAt DESC")
    List<MealLog> findTodaysMealLogs(@Param("userId") Long userId);
    
    @Query("SELECT AVG(m.rating) FROM MealLog m WHERE m.meal.id = :mealId AND m.rating IS NOT NULL")
    Double getAverageRatingForMeal(@Param("mealId") Long mealId);
}