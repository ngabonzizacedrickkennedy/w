package com.sheshape.model;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "meal_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class MealLog {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnoreProperties({"password", "authorities", "profile", "createdAt", "updatedAt", "hibernateLazyInitializer", "handler"})
    private User user;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "meal_id", nullable = false)
    @JsonIgnoreProperties({"createdBy", "hibernateLazyInitializer", "handler"})
    private Meal meal;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "daily_meal_plan_id")
    @JsonIgnoreProperties({"user", "meal", "nutritionPlan", "hibernateLazyInitializer", "handler"})
    private DailyMealPlan dailyMealPlan; // Reference to the planned meal if it was from a plan
    
    @CreationTimestamp
    @Column(name = "consumed_at", nullable = false)
    private LocalDateTime consumedAt;
    
    @Column(name = "servings_consumed", nullable = false)
    private Double servingsConsumed = 1.0;
    
    @Column(name = "calories_consumed", nullable = false)
    private Integer caloriesConsumed;
    
    @Column(name = "protein_consumed", nullable = false)
    private Double proteinConsumed;
    
    @Column(name = "carbs_consumed", nullable = false)
    private Double carbsConsumed;
    
    @Column(name = "fats_consumed", nullable = false)
    private Double fatsConsumed;
    
    @Column(name = "rating")
    private Integer rating; // 1-5 stars
    
    @Column(columnDefinition = "TEXT")
    private String notes;
    
    @Column(name = "meal_type")
    @Enumerated(EnumType.STRING)
    private Meal.MealType mealType;
}