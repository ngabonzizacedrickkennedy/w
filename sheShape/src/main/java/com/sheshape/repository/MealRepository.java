package com.sheshape.repository;

import com.sheshape.model.Meal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MealRepository extends JpaRepository<Meal, Long> {
    
    List<Meal> findByDietTypeAndIsActiveTrue(Meal.DietType dietType);
    
    List<Meal> findByMealTypeAndIsActiveTrue(Meal.MealType mealType);
    
    List<Meal> findByDietTypeAndMealTypeAndIsActiveTrue(Meal.DietType dietType, Meal.MealType mealType);
    
    List<Meal> findByIsActiveTrue();
    
      // FIXED: Added OR m.isActive IS NULL to handle cases where isActive might be NULL
    @Query("SELECT m FROM Meal m LEFT JOIN FETCH m.createdBy WHERE m.createdBy.id = :nutritionistId AND (m.isActive = true OR m.isActive IS NULL)")
    List<Meal> findByCreatedBy_IdAndIsActiveTrue(@Param("nutritionistId") Long nutritionistId);
    
    @Query("SELECT m FROM Meal m WHERE m.isActive = true " +
           "AND m.dietType = :dietType " +
           "AND m.mealType = :mealType " +
           "AND m.calories BETWEEN :minCalories AND :maxCalories " +
           "AND NOT EXISTS (SELECT 1 FROM m.allergens a WHERE a IN :allergens)")
    List<Meal> findCompatibleMeals(
        @Param("dietType") Meal.DietType dietType,
        @Param("mealType") Meal.MealType mealType,
        @Param("minCalories") Integer minCalories,
        @Param("maxCalories") Integer maxCalories,
        @Param("allergens") List<String> allergens
    );
    
    @Query("SELECT m FROM Meal m WHERE m.isActive = true " +
           "AND (:name IS NULL OR LOWER(m.name) LIKE LOWER(CONCAT('%', :name, '%'))) " +
           "AND (:dietType IS NULL OR m.dietType = :dietType) " +
           "AND (:mealType IS NULL OR m.mealType = :mealType)")
    List<Meal> searchMeals(
        @Param("name") String name,
        @Param("dietType") Meal.DietType dietType,
        @Param("mealType") Meal.MealType mealType
    );
}