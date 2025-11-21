import { api } from '@/lib/api';
import { DailyMealPlan } from '@/types/meal';
import { UserNutritionPlan } from './nutritionService';

export const nutritionistService = {
  // Get all clients enrolled in nutritionist's plans
  getMyClients: async (nutritionistId: number): Promise<UserNutritionPlan[]> => {
    const response = await api.get('/api/nutritionist/my-clients', {
      params: { nutritionistId }
    });
    return response.data;
  },
  
  // Assign a meal to a client
  assignMealToClient: async (
  userId: number,
  mealId: number,
  planDate: string,
  nutritionPlanId: number,
  mealType: string
): Promise<DailyMealPlan> => {
  const response = await api.post('/api/nutritionist/assign-meal', null, {
    params: {
      userId,
      mealId,
      planDate,
      nutritionPlanId,
      mealType
    }
  });
  return response.data;
},
  // Get client's meal plan for date range
  getClientMealPlan: async (
    userId: number,
    startDate: string,
    endDate: string
  ): Promise<DailyMealPlan[]> => {
    const response = await api.get('/api/nutritionist/client-meal-plan', {
      params: { userId, startDate, endDate }
    });
    return response.data;
  },

  // Remove meal from plan
  removeMealFromPlan: async (dailyMealPlanId: number): Promise<void> => {
    await api.delete(`/api/nutritionist/remove-meal/${dailyMealPlanId}`);
  },
  updateMealInPlan: async (
  dailyMealPlanId: number,
  newMealId: number,
  newMealType: string
): Promise<DailyMealPlan> => {
  const response = await api.put(`/api/nutritionist/update-meal/${dailyMealPlanId}`, null, {
    params: {
      newMealId,
      newMealType
    }
  });
  return response.data;
},

  
};