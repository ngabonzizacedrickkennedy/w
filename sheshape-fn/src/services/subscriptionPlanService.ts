import { api } from '@/lib/api';

export interface SubscriptionPlan {
  id: number;
  planType: 'MONTHLY' | 'ANNUAL';
  price: number;
  description: string;
  isActive: boolean;
}

export const subscriptionPlanService = {
  getAll: async (): Promise<SubscriptionPlan[]> => {
    const response = await api.get('/api/subscription-plans');
    return response.data;
  },

  getByType: async (planType: 'MONTHLY' | 'ANNUAL'): Promise<SubscriptionPlan> => {
    const response = await api.get(`/api/subscription-plans/${planType}`);
    return response.data;
  },

  update: async (id: number, data: Partial<SubscriptionPlan>): Promise<SubscriptionPlan> => {
    const response = await api.put(`/api/subscription-plans/${id}`, data);
    return response.data;
  },

  initialize: async (): Promise<void> => {
    await api.post('/api/subscription-plans/initialize');
  }
};