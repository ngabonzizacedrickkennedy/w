package com.sheshape.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "user_nutrition_profiles")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserNutritionProfile {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @OneToOne
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "diet_type", nullable = false)
    private Meal.DietType dietType;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "nutrition_goal", nullable = false)
    private NutritionGoal nutritionGoal; // WEIGHT_LOSS, MUSCLE_GAIN, MAINTENANCE, ATHLETIC_PERFORMANCE
    
    @Column(name = "daily_calorie_target", nullable = false)
    private Integer dailyCalorieTarget;
    
    @Column(name = "daily_protein_target")
    private Double dailyProteinTarget; // in grams
    
    @Column(name = "daily_carbs_target")
    private Double dailyCarbsTarget; // in grams
    
    @Column(name = "daily_fats_target")
    private Double dailyFatsTarget; // in grams
    
    @ElementCollection
    @CollectionTable(name = "user_allergens", joinColumns = @JoinColumn(name = "profile_id"))
    @Column(name = "allergen")
    private List<String> allergens = new ArrayList<>();
    
    @ElementCollection
    @CollectionTable(name = "user_food_dislikes", joinColumns = @JoinColumn(name = "profile_id"))
    @Column(name = "dislike")
    private List<String> foodDislikes = new ArrayList<>();
    
    @Column(name = "meals_per_day")
    private Integer mealsPerDay = 3; // Default to 3 meals
    
    @Column(name = "include_snacks")
    private Boolean includeSnacks = false;
    
    @Column(name = "activity_level")
    @Enumerated(EnumType.STRING)
    private ActivityLevel activityLevel;
    
    @Column(name = "height_cm")
    private Double heightCm;
    
    @Column(name = "current_weight_kg")
    private Double currentWeightKg;
    
    @Column(name = "target_weight_kg")
    private Double targetWeightKg;
    
    @Column(name = "age")
    private Integer age;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "gender")
    private Gender gender;
    
    @Column(name = "is_active")
    private Boolean isActive = true;
    
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    // Enums
    public enum NutritionGoal {
        WEIGHT_LOSS, MUSCLE_GAIN, MAINTENANCE, ATHLETIC_PERFORMANCE
    }
    
    public enum ActivityLevel {
        SEDENTARY, LIGHTLY_ACTIVE, MODERATELY_ACTIVE, VERY_ACTIVE, EXTREMELY_ACTIVE
    }
    
    public enum Gender {
        MALE, FEMALE, OTHER
    }
}