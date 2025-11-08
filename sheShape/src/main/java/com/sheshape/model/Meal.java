package com.sheshape.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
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
@Table(name = "meals")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Meal {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String name;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    @Column(name = "image_url")
    private String imageUrl;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "meal_type", nullable = false)
    private MealType mealType;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "diet_type", nullable = false)
    private DietType dietType;
    
    @Column(nullable = false)
    private Integer calories;
    
    @Column(nullable = false)
    private Double protein;
    
    @Column(nullable = false)
    private Double carbs;
    
    @Column(nullable = false)
    private Double fats;
    
    @Column(name = "prep_time")
    private Integer prepTime;
    
    @Column(name = "cook_time")
    private Integer cookTime;
    
    @Column(nullable = false)
    private Integer servings;
    
    @ElementCollection
    @CollectionTable(name = "meal_ingredients", joinColumns = @JoinColumn(name = "meal_id"))
    @Column(name = "ingredient")
    private List<String> ingredients = new ArrayList<>();
    
    @ElementCollection
    @CollectionTable(name = "meal_instructions", joinColumns = @JoinColumn(name = "meal_id"))
    @Column(name = "instruction", columnDefinition = "TEXT")
    @OrderColumn(name = "step_order")
    private List<String> instructions = new ArrayList<>();
    
    @ElementCollection
    @CollectionTable(name = "meal_allergens", joinColumns = @JoinColumn(name = "meal_id"))
    @Column(name = "allergen")
    private List<String> allergens = new ArrayList<>();
    
    @ElementCollection
    @CollectionTable(name = "meal_tags", joinColumns = @JoinColumn(name = "meal_id"))
    @Column(name = "tag")
    private List<String> tags = new ArrayList<>();
    
    // FIXED: Added @JsonIgnoreProperties to prevent infinite recursion during serialization
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "created_by")
    @JsonIgnoreProperties({"enrolledPrograms", "favoritedPrograms", "purchasedProducts", "orders", 
                          "cartItems", "nutritionPlans", "enrolledNutritionPlans", "reviews", 
                          "notifications", "mealLogs", "dailyMealPlans", "nutritionProfile", 
                          "password", "roles", "createdMeals"})
    private User createdBy;
    
    @Column(name = "is_active")
    private Boolean isActive = true;
    
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    // Enums
    public enum MealType {
        BREAKFAST, LUNCH, DINNER, SNACK
    }
    
    public enum DietType {
        BALANCED, LOW_CARB, HIGH_PROTEIN, VEGAN, VEGETARIAN, KETO, PALEO
    }
}