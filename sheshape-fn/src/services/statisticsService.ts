import { api } from '@/lib/api';

export interface HomeStatistics {
  totalClients: number;
  totalPrograms: number;
  totalNutritionPlans: number;
  totalTransformed: number;
  averageRating: number;
}

export interface NutritionStatistics {
  totalPlans: number;
  totalTransformed: number;
  averageRating: number;
}

export interface ProgramStatistics {
  totalPrograms: number;
  totalEnrolled: number;
  averageRating: number;
  successRate: number;
}

export const statisticsService = {
  async getHomeStatistics(): Promise<HomeStatistics> {
    const response = await api.get<HomeStatistics>('/api/statistics/home');
    return response.data;
  },

  async getNutritionStatistics(): Promise<NutritionStatistics> {
    const response = await api.get<NutritionStatistics>('/api/statistics/nutrition');
    return response.data;
  },

  async getProgramStatistics(): Promise<ProgramStatistics> {
    const response = await api.get<ProgramStatistics>('/api/statistics/programs');
    return response.data;
  }
};