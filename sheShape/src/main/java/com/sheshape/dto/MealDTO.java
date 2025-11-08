package com.sheshape.dto;

import com.sheshape.model.Meal;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MealDTO {
    private Long id;
    private String name;
    private String description;
    private String imageUrl;
    private String mealType;
    private String dietType;
    private Integer calories;
    private Double protein;
    private Double carbs;
    private Double fats;
    private Integer prepTime;
    private Integer cookTime;
    private Integer servings;
    private List<String> ingredients;
    private List<String> instructions;
    private List<String> allergens;
    private List<String> tags;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Simplified creator information (no nested objects)
    private Long createdById;
    private String createdByUsername;
    private String createdByFirstName;
    private String createdByLastName;
    
    // Constructor to convert from Entity to DTO
    public MealDTO(Meal meal) {
        this.id = meal.getId();
        this.name = meal.getName();
        this.description = meal.getDescription();
        this.imageUrl = meal.getImageUrl();
        this.mealType = meal.getMealType() != null ? meal.getMealType().name() : null;
        this.dietType = meal.getDietType() != null ? meal.getDietType().name() : null;
        this.calories = meal.getCalories();
        this.protein = meal.getProtein();
        this.carbs = meal.getCarbs();
        this.fats = meal.getFats();
        this.prepTime = meal.getPrepTime();
        this.cookTime = meal.getCookTime();
        this.servings = meal.getServings();
        this.ingredients = meal.getIngredients();
        this.instructions = meal.getInstructions();
        this.allergens = meal.getAllergens();
        this.tags = meal.getTags();
        this.isActive = meal.getIsActive();
        this.createdAt = meal.getCreatedAt();
        this.updatedAt = meal.getUpdatedAt();
        
        // Safely extract creator information
        if (meal.getCreatedBy() != null) {
            this.createdById = meal.getCreatedBy().getId();
            this.createdByUsername = meal.getCreatedBy().getUsername();
            if (meal.getCreatedBy().getProfile() != null) {
                this.createdByFirstName = meal.getCreatedBy().getProfile().getFirstName();
                this.createdByLastName = meal.getCreatedBy().getProfile().getLastName();
            }
        }
    }
}