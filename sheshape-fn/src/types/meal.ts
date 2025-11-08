// src/types/meal.ts
export enum MealType {
  BREAKFAST = 'BREAKFAST',
  LUNCH = 'LUNCH',
  DINNER = 'DINNER',
  SNACK = 'SNACK'
}

export enum DietType {
  BALANCED = 'BALANCED',
  LOW_CARB = 'LOW_CARB',
  HIGH_PROTEIN = 'HIGH_PROTEIN',
  VEGAN = 'VEGAN',
  VEGETARIAN = 'VEGETARIAN',
  KETO = 'KETO',
  PALEO = 'PALEO'
}

export enum NutritionGoal {
  WEIGHT_LOSS = 'WEIGHT_LOSS',
  MUSCLE_GAIN = 'MUSCLE_GAIN',
  MAINTENANCE = 'MAINTENANCE',
  ATHLETIC_PERFORMANCE = 'ATHLETIC_PERFORMANCE'
}

export enum ActivityLevel {
  SEDENTARY = 'SEDENTARY',
  LIGHTLY_ACTIVE = 'LIGHTLY_ACTIVE',
  MODERATELY_ACTIVE = 'MODERATELY_ACTIVE',
  VERY_ACTIVE = 'VERY_ACTIVE',
  EXTREMELY_ACTIVE = 'EXTREMELY_ACTIVE'
}

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER'
}

// Updated Meal interface to match MealDTO from backend
export interface Meal {
  id: number;
  name: string;
  description: string;
  imageUrl?: string;
  mealType: MealType;
  dietType: DietType;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  prepTime: number;
  cookTime: number;
  servings: number;
  ingredients: string[];
  instructions: string[];
  allergens: string[];
  tags: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  // Creator information from MealDTO
  createdById?: number;
  createdByUsername?: string;
  createdByFirstName?: string;
  createdByLastName?: string;
}

export interface MealFormData {
  name: string;
  description: string;
  imageUrl?: string;
  mealType: MealType;
  dietType: DietType;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  prepTime: number;
  cookTime: number;
  servings: number;
  ingredients: string[];
  instructions: string[];
  allergens: string[];
  tags: string[];
}

export interface UserNutritionProfile {
  id: number;
  user: {
    id: number;
    username: string;
    email: string;
  };
  dietType: DietType;
  nutritionGoal: NutritionGoal;
  dailyCalorieTarget: number;
  dailyProteinTarget?: number;
  dailyCarbsTarget?: number;
  dailyFatsTarget?: number;
  allergens: string[];
  foodDislikes: string[];
  mealsPerDay: number;
  includeSnacks: boolean;
  activityLevel: ActivityLevel;
  heightCm?: number;
  currentWeightKg?: number;
  targetWeightKg?: number;
  age?: number;
  gender?: Gender;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NutritionProfileFormData {
  dietType: DietType;
  nutritionGoal: NutritionGoal;
  dailyCalorieTarget: number;
  dailyProteinTarget?: number;
  dailyCarbsTarget?: number;
  dailyFatsTarget?: number;
  allergens: string[];
  foodDislikes: string[];
  mealsPerDay: number;
  includeSnacks: boolean;
  activityLevel: ActivityLevel;
  heightCm?: number;
  currentWeightKg?: number;
  targetWeightKg?: number;
  age?: number;
  gender?: Gender;
}

export interface DailyMealPlan {
  id: number;
  user: {
    id: number;
    username: string;
  };
  meal: Meal;
  planDate: string;
  mealType: MealType;
  nutritionPlan?: {
    id: number;
    title: string;
  };
  isCompleted: boolean;
  completedAt?: string;
  caloriesTarget: number;
  proteinTarget: number;
  carbsTarget: number;
  fatsTarget: number;
  createdAt: string;
}

export interface MealLog {
  id: number;
  user: {
    id: number;
    username: string;
  };
  meal: Meal;
  dailyMealPlan?: DailyMealPlan;
  consumedAt: string;
  servingsConsumed: number;
  caloriesConsumed: number;
  proteinConsumed: number;
  carbsConsumed: number;
  fatsConsumed: number;
  rating?: number;
  notes?: string;
  mealType: MealType;
}

export interface MealLogFormData {
  mealId: number;
  servings: number;
  rating?: number;
  notes?: string;
}

export interface DailyNutritionSummary {
  date: string;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFats: number;
  mealsLogged: number;
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFats: number;
}

export interface MealSearchParams {
  name?: string;
  dietType?: DietType;
  mealType?: MealType;
  minCalories?: number;
  maxCalories?: number;
  allergens?: string[];
}