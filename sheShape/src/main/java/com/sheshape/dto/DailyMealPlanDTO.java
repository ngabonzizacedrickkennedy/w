package com.sheshape.dto;

import com.sheshape.model.DailyMealPlan;
import com.sheshape.model.Meal;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DailyMealPlanDTO {
    private Long id;
    private Long userId;
    private String userEmail;
    private MealDTO meal;
    private LocalDate planDate;
    private String mealType;
    private Boolean isCompleted;
    private LocalDateTime completedAt;
    private Integer caloriesTarget;
    private Double proteinTarget;
    private Double carbsTarget;
    private Double fatsTarget;
    private LocalDateTime createdAt;
    
    public DailyMealPlanDTO(DailyMealPlan plan) {
        this.id = plan.getId();
        this.userId = plan.getUser().getId();
        this.userEmail = plan.getUser().getEmail();
        this.meal = new MealDTO(plan.getMeal());
        this.planDate = plan.getPlanDate();
        this.mealType = plan.getMealType() != null ? plan.getMealType().name() : null;
        this.isCompleted = plan.getIsCompleted();
        this.completedAt = plan.getCompletedAt();
        this.caloriesTarget = plan.getCaloriesTarget();
        this.proteinTarget = plan.getProteinTarget();
        this.carbsTarget = plan.getCarbsTarget();
        this.fatsTarget = plan.getFatsTarget();
        this.createdAt = plan.getCreatedAt();
    }
}