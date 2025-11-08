// src/hooks/useMeals.ts
import { useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import { mealService } from '@/services/mealService';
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

interface UseMealsReturn {
  meals: Meal[];
  dailyPlan: DailyMealPlan[];
  mealLogs: MealLog[];
  nutritionProfile: UserNutritionProfile | null;
  todaysSummary: DailyNutritionSummary | null;
  isLoading: boolean;
  error: string | null;
  
  // Meal operations
  fetchAllMeals: () => Promise<Meal[]>;
  fetchMealById: (mealId: number) => Promise<Meal | null>;
  createMeal: (mealData: MealFormData, nutritionistId: number) => Promise<Meal | null>;
  updateMeal: (mealId: number, mealData: MealFormData) => Promise<Meal | null>;
  deleteMeal: (mealId: number) => Promise<boolean>;
  searchMeals: (params: MealSearchParams) => Promise<Meal[]>;
  fetchMealsByDietType: (dietType: DietType) => Promise<Meal[]>;
  fetchMealsByMealType: (mealType: MealType) => Promise<Meal[]>;
  
  // Nutrition profile operations
  createOrUpdateProfile: (userId: number, profileData: NutritionProfileFormData) => Promise<UserNutritionProfile | null>;
  fetchNutritionProfile: (userId: number) => Promise<UserNutritionProfile | null>;
  checkHasProfile: (userId: number) => Promise<boolean>;
  
  // Daily meal plan operations
  generateMealPlan: (userId: number, startDate: string, endDate: string, nutritionPlanId?: number) => Promise<DailyMealPlan[]>;
  fetchDailyPlan: (userId: number, date: string) => Promise<DailyMealPlan[]>;
  fetchTodaysPlan: (userId: number) => Promise<DailyMealPlan[]>;
  fetchPlanRange: (userId: number, startDate: string, endDate: string) => Promise<DailyMealPlan[]>;
  completeMeal: (dailyMealPlanId: number, userId: number) => Promise<boolean>;
  regeneratePlan: (userId: number, startDate: string, endDate: string) => Promise<boolean>;
  
  // Meal logging operations
  logMeal: (userId: number, logData: MealLogFormData) => Promise<MealLog | null>;
  logMealFromPlan: (userId: number, dailyMealPlanId: number, rating?: number, notes?: string) => Promise<MealLog | null>;
  fetchMealLogs: (userId: number) => Promise<MealLog[]>;
  fetchTodaysLogs: (userId: number) => Promise<MealLog[]>;
  fetchLogsByDateRange: (userId: number, startDate: string, endDate: string) => Promise<MealLog[]>;
  fetchTodaysSummary: (userId: number) => Promise<DailyNutritionSummary | null>;
  
  // Statistics
  fetchTodayCalories: (userId: number) => Promise<number>;
  
  clearError: () => void;
}

export function useMeals(): UseMealsReturn {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [dailyPlan, setDailyPlan] = useState<DailyMealPlan[]>([]);
  const [mealLogs, setMealLogs] = useState<MealLog[]>([]);
  const [nutritionProfile, setNutritionProfile] = useState<UserNutritionProfile | null>(null);
  const [todaysSummary, setTodaysSummary] = useState<DailyNutritionSummary | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ========== MEAL OPERATIONS ==========

  const fetchAllMeals = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await mealService.getAllMeals();
      setMeals(data);
      return data;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch meals';
      setError(errorMessage);
      toast.error(errorMessage);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchMealById = useCallback(async (mealId: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await mealService.getMealById(mealId);
      return data;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch meal';
      setError(errorMessage);
      toast.error(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createMeal = useCallback(async (mealData: MealFormData, nutritionistId: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const newMeal = await mealService.createMeal(mealData, nutritionistId);
      setMeals(prev => [newMeal, ...prev]);
      toast.success('Meal created successfully');
      return newMeal;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to create meal';
      setError(errorMessage);
      toast.error(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateMeal = useCallback(async (mealId: number, mealData: MealFormData) => {
    setIsLoading(true);
    setError(null);
    try {
      const updatedMeal = await mealService.updateMeal(mealId, mealData);
      setMeals(prev => prev.map(m => m.id === mealId ? updatedMeal : m));
      toast.success('Meal updated successfully');
      return updatedMeal;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to update meal';
      setError(errorMessage);
      toast.error(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteMeal = useCallback(async (mealId: number) => {
    setIsLoading(true);
    setError(null);
    try {
      await mealService.deleteMeal(mealId);
      setMeals(prev => prev.filter(m => m.id !== mealId));
      toast.success('Meal deleted successfully');
      return true;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to delete meal';
      setError(errorMessage);
      toast.error(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const searchMeals = useCallback(async (params: MealSearchParams) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await mealService.searchMeals(params);
      setMeals(data);
      return data;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to search meals';
      setError(errorMessage);
      toast.error(errorMessage);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchMealsByDietType = useCallback(async (dietType: DietType) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await mealService.getMealsByDietType(dietType);
      return data;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch meals';
      setError(errorMessage);
      toast.error(errorMessage);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchMealsByMealType = useCallback(async (mealType: MealType) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await mealService.getMealsByMealType(mealType);
      return data;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch meals';
      setError(errorMessage);
      toast.error(errorMessage);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ========== NUTRITION PROFILE OPERATIONS ==========

  const createOrUpdateProfile = useCallback(async (
    userId: number,
    profileData: NutritionProfileFormData
  ) => {
    setIsLoading(true);
    setError(null);
    try {
      const profile = await mealService.createOrUpdateNutritionProfile(userId, profileData);
      setNutritionProfile(profile);
      toast.success('Nutrition profile saved successfully');
      return profile;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to save nutrition profile';
      setError(errorMessage);
      toast.error(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchNutritionProfile = useCallback(async (userId: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const profile = await mealService.getNutritionProfile(userId);
      setNutritionProfile(profile);
      return profile;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch nutrition profile';
      setError(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const checkHasProfile = useCallback(async (userId: number) => {
    try {
      return await mealService.hasNutritionProfile(userId);
    } catch (err: any) {
      return false;
    }
  }, []);

  // ========== DAILY MEAL PLAN OPERATIONS ==========

  const generateMealPlan = useCallback(async (
    userId: number,
    startDate: string,
    endDate: string,
    nutritionPlanId?: number
  ) => {
    setIsLoading(true);
    setError(null);
    try {
      const plans = await mealService.generateDailyMealPlan(userId, startDate, endDate, nutritionPlanId);
      toast.success('Meal plan generated successfully');
      return plans;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to generate meal plan';
      setError(errorMessage);
      toast.error(errorMessage);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchDailyPlan = useCallback(async (userId: number, date: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const plans = await mealService.getDailyMealPlan(userId, date);
      setDailyPlan(plans);
      return plans;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch daily plan';
      setError(errorMessage);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchTodaysPlan = useCallback(async (userId: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const plans = await mealService.getTodaysMealPlan(userId);
      setDailyPlan(plans);
      return plans;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch today\'s plan';
      setError(errorMessage);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchPlanRange = useCallback(async (
    userId: number,
    startDate: string,
    endDate: string
  ) => {
    setIsLoading(true);
    setError(null);
    try {
      const plans = await mealService.getMealPlanRange(userId, startDate, endDate);
      return plans;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch meal plan';
      setError(errorMessage);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const completeMeal = useCallback(async (dailyMealPlanId: number, userId: number) => {
    setIsLoading(true);
    setError(null);
    try {
      await mealService.markMealAsCompleted(dailyMealPlanId, userId);
      setDailyPlan(prev => prev.map(p => 
        p.id === dailyMealPlanId ? { ...p, isCompleted: true } : p
      ));
      toast.success('Meal marked as completed');
      return true;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to mark meal as completed';
      setError(errorMessage);
      toast.error(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const regeneratePlan = useCallback(async (
    userId: number,
    startDate: string,
    endDate: string
  ) => {
    setIsLoading(true);
    setError(null);
    try {
      await mealService.regenerateMealPlan(userId, startDate, endDate);
      toast.success('Meal plan regenerated successfully');
      return true;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to regenerate meal plan';
      setError(errorMessage);
      toast.error(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ========== MEAL LOGGING OPERATIONS ==========

  const logMeal = useCallback(async (userId: number, logData: MealLogFormData) => {
    setIsLoading(true);
    setError(null);
    try {
      const log = await mealService.logMeal(userId, logData);
      setMealLogs(prev => [log, ...prev]);
      toast.success('Meal logged successfully');
      return log;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to log meal';
      setError(errorMessage);
      toast.error(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logMealFromPlan = useCallback(async (
    userId: number,
    dailyMealPlanId: number,
    rating?: number,
    notes?: string
  ) => {
    setIsLoading(true);
    setError(null);
    try {
      const log = await mealService.logMealFromPlan(userId, dailyMealPlanId, rating, notes);
      setMealLogs(prev => [log, ...prev]);
      setDailyPlan(prev => prev.map(p => 
        p.id === dailyMealPlanId ? { ...p, isCompleted: true } : p
      ));
      toast.success('Meal logged successfully');
      return log;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to log meal';
      setError(errorMessage);
      toast.error(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchMealLogs = useCallback(async (userId: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const logs = await mealService.getUserMealLogs(userId);
      setMealLogs(logs);
      return logs;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch meal logs';
      setError(errorMessage);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchTodaysLogs = useCallback(async (userId: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const logs = await mealService.getTodaysMealLogs(userId);
      setMealLogs(logs);
      return logs;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch today\'s logs';
      setError(errorMessage);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchLogsByDateRange = useCallback(async (
    userId: number,
    startDate: string,
    endDate: string
  ) => {
    setIsLoading(true);
    setError(null);
    try {
      const logs = await mealService.getMealLogsByDateRange(userId, startDate, endDate);
      return logs;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch meal logs';
      setError(errorMessage);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchTodaysSummary = useCallback(async (userId: number) => {
    setIsLoading(true);
    setError(null);
    try {
      const summary = await mealService.getTodaysSummary(userId);
      setTodaysSummary(summary);
      return summary;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch summary';
      setError(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchTodayCalories = useCallback(async (userId: number) => {
    try {
      return await mealService.getTodayCalories(userId);
    } catch (err: any) {
      return 0;
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    meals,
    dailyPlan,
    mealLogs,
    nutritionProfile,
    todaysSummary,
    isLoading,
    error,
    fetchAllMeals,
    fetchMealById,
    createMeal,
    updateMeal,
    deleteMeal,
    searchMeals,
    fetchMealsByDietType,
    fetchMealsByMealType,
    createOrUpdateProfile,
    fetchNutritionProfile,
    checkHasProfile,
    generateMealPlan,
    fetchDailyPlan,
    fetchTodaysPlan,
    fetchPlanRange,
    completeMeal,
    regeneratePlan,
    logMeal,
    logMealFromPlan,
    fetchMealLogs,
    fetchTodaysLogs,
    fetchLogsByDateRange,
    fetchTodaysSummary,
    fetchTodayCalories,
    clearError,
  };
}