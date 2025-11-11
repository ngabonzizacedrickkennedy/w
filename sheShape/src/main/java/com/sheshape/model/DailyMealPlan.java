package com.sheshape.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "daily_meal_plans", 
       uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "plan_date", "meal_type"}))
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class DailyMealPlan {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.EAGER)
@JoinColumn(name = "user_id", nullable = false)
@JsonIgnoreProperties({"password", "meals", "enrolledPrograms", "dailyMealPlans", "mealLogs", "nutritionProfile", "createdMeals", "userNutritionProfile", "orders", "cart", "sessions", "reviews"})
private User user;

@ManyToOne(fetch = FetchType.EAGER)
@JoinColumn(name = "meal_id", nullable = false)
@JsonIgnoreProperties({"createdBy", "nutritionist", "dailyMealPlans", "mealLogs"})
private Meal meal;
    
    @Column(name = "plan_date", nullable = false)
    private LocalDate planDate;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "meal_type", nullable = false)
    private Meal.MealType mealType;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "nutrition_plan_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "dailyMealPlans"})
    private NutritionPlan nutritionPlan;
    
    @Column(name = "is_completed")
    private Boolean isCompleted = false;
    
    @Column(name = "completed_at")
    private LocalDateTime completedAt;
    
    @Column(name = "calories_target")
    private Integer caloriesTarget;
    
    @Column(name = "protein_target")
    private Double proteinTarget;
    
    @Column(name = "carbs_target")
    private Double carbsTarget;
    
    @Column(name = "fats_target")
    private Double fatsTarget;
    
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}