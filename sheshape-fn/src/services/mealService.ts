// src/services/mealService.ts
import { api } from '@/lib/api';
import {
  Meal,
  MealFormData,
  UserNutritionProfile,
  NutritionProfileFormData,
  DailyMealPlan,
  MealLog,
  MealLogFormData,
  DailyNutritionSummary,
  MealSearchParams,
  DietType,
  MealType,
} from '@/types/meal';

export const mealService = {
  // ========== MEAL CRUD OPERATIONS ==========
  
  // Get all active meals
  getAllMeals: async (): Promise<Meal[]> => {
    const response = await api.get('/api/meals');
    return response.data;
  },

  // Get meal by ID
  getMealById: async (mealId: number): Promise<Meal> => {
    const response = await api.get(`/api/meals/${mealId}`);
    return response.data;
  },

  // Create a new meal (nutritionist only)
  createMeal: async (mealData: MealFormData, nutritionistId: number): Promise<Meal> => {
    const response = await api.post('/api/meals', mealData, {
      params: { nutritionistId }
    });
    return response.data;
  },

  // Update an existing meal
  updateMeal: async (mealId: number, mealData: MealFormData): Promise<Meal> => {
    const response = await api.put(`/api/meals/${mealId}`, mealData);
    return response.data;
  },

  // Delete a meal (soft delete)
  deleteMeal: async (mealId: number): Promise<void> => {
    await api.delete(`/api/meals/${mealId}`);
  },

  // Get meals by diet type
  getMealsByDietType: async (dietType: DietType): Promise<Meal[]> => {
    const response = await api.get(`/api/meals/diet/${dietType}`);
    return response.data;
  },

  // Get meals by meal type (breakfast, lunch, dinner)
  getMealsByMealType: async (mealType: MealType): Promise<Meal[]> => {
    const response = await api.get(`/api/meals/meal-type/${mealType}`);
    return response.data;
  },

  // Search meals with filters
  searchMeals: async (params: MealSearchParams): Promise<Meal[]> => {
    const response = await api.get('/api/meals/search', { params });
    return response.data;
  },

  // Get meals created by a specific nutritionist
  getMealsByNutritionist: async (nutritionistId: number): Promise<Meal[]> => {
    const response = await api.get(`/api/meals/nutritionist/${nutritionistId}`);
    return response.data;
  },

  // Get average rating for a meal
  getMealRating: async (mealId: number): Promise<number> => {
    const response = await api.get(`/api/meals/${mealId}/rating`);
    return response.data.averageRating;
  },

  // ========== USER NUTRITION PROFILE OPERATIONS ==========

  // Create or update user nutrition profile
  createOrUpdateNutritionProfile: async (
    userId: number,
    profileData: NutritionProfileFormData
  ): Promise<UserNutritionProfile> => {
    const response = await api.post('/api/meals/nutrition-profile', profileData, {
      params: { userId }
    });
    return response.data;
  },

  // Get user's nutrition profile
  getNutritionProfile: async (userId: number): Promise<UserNutritionProfile> => {
    const response = await api.get(`/api/meals/nutrition-profile/${userId}`);
    return response.data;
  },

  // Check if user has a nutrition profile
  hasNutritionProfile: async (userId: number): Promise<boolean> => {
    const response = await api.get(`/api/meals/nutrition-profile/${userId}/exists`);
    return response.data.exists;
  },

  // ========== DAILY MEAL PLAN OPERATIONS ==========

  // Generate daily meal plan for a date range
  generateDailyMealPlan: async (
    userId: number,
    startDate: string,
    endDate: string,
    nutritionPlanId?: number
  ): Promise<DailyMealPlan[]> => {
    const response = await api.post('/api/meals/daily-plan/generate', null, {
      params: {
        userId,
        startDate,
        endDate,
        nutritionPlanId
      }
    });
    return response.data;
  },

  // Get user's daily meal plan for a specific date
  getDailyMealPlan: async (userId: number, date: string): Promise<DailyMealPlan[]> => {
    const response = await api.get(`/api/meals/daily-plan/${userId}`, {
      params: { date }
    });
    return response.data;
  },

  // Get user's meal plan for today
  getTodaysMealPlan: async (userId: number): Promise<DailyMealPlan[]> => {
    const response = await api.get(`/api/meals/daily-plan/${userId}/today`);
    return response.data;
  },

  // Get user's meal plan for a date range
  getMealPlanRange: async (
    userId: number,
    startDate: string,
    endDate: string
  ): Promise<DailyMealPlan[]> => {
    const response = await api.get(`/api/meals/daily-plan/${userId}/range`, {
      params: { startDate, endDate }
    });
    return response.data;
  },

  // Mark a meal as completed
  markMealAsCompleted: async (
    dailyMealPlanId: number,
    userId: number
  ): Promise<DailyMealPlan> => {
    const response = await api.put(
      `/api/meals/daily-plan/${dailyMealPlanId}/complete`,
      null,
      { params: { userId } }
    );
    return response.data;
  },

  // Regenerate meal plan for a date range
  regenerateMealPlan: async (
    userId: number,
    startDate: string,
    endDate: string
  ): Promise<void> => {
    await api.post(`/api/meals/daily-plan/${userId}/regenerate`, null, {
      params: { startDate, endDate }
    });
  },

  // ========== MEAL LOG OPERATIONS ==========

  // Log a meal consumption manually
  logMeal: async (
    userId: number,
    logData: MealLogFormData
  ): Promise<MealLog> => {
    const response = await api.post('/api/meal-logs', null, {
      params: {
        userId,
        mealId: logData.mealId,
        servings: logData.servings,
        rating: logData.rating,
        notes: logData.notes
      }
    });
    return response.data;
  },

  // Log meal from daily plan (mark as eaten)
  logMealFromPlan: async (
    userId: number,
    dailyMealPlanId: number,
    rating?: number,
    notes?: string
  ): Promise<MealLog> => {
    const response = await api.post('/api/meal-logs/from-plan', null, {
      params: {
        userId,
        dailyMealPlanId,
        rating,
        notes
      }
    });
    return response.data;
  },

  // Get all meal logs for a user
  getUserMealLogs: async (userId: number): Promise<MealLog[]> => {
    const response = await api.get(`/api/meal-logs/${userId}`);
    return response.data;
  },

  // Get today's meal logs for a user
  getTodaysMealLogs: async (userId: number): Promise<MealLog[]> => {
    const response = await api.get(`/api/meal-logs/${userId}/today`);
    return response.data;
  },

  // Get meal logs for a date range
  getMealLogsByDateRange: async (
    userId: number,
    startDate: string,
    endDate: string
  ): Promise<MealLog[]> => {
    const response = await api.get(`/api/meal-logs/${userId}/range`, {
      params: { startDate, endDate }
    });
    return response.data;
  },

  // Get today's nutrition summary
  getTodaysSummary: async (userId: number): Promise<DailyNutritionSummary> => {
    const response = await api.get(`/api/meal-logs/${userId}/summary`);
    return response.data;
  },

  // ========== STATISTICS ==========

  // Get today's total calories consumed
  getTodayCalories: async (userId: number): Promise<number> => {
    const response = await api.get(`/api/meals/stats/${userId}/calories-today`);
    return response.data.caloriesConsumed;
  },

  // Get completed meals count for a date range
  getCompletedMealsCount: async (
    userId: number,
    startDate: string,
    endDate: string
  ): Promise<number> => {
    const response = await api.get(`/api/meals/stats/${userId}/completed-meals`, {
      params: { startDate, endDate }
    });
    return response.data.completedMeals;
  },
};