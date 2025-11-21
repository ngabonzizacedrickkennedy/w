import { api } from '@/lib/api';

export interface Subscription {
  id: number;
  userId: number;
  planType: 'MONTHLY' | 'ANNUAL';
  status: 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
  startDate: string;
  expiryDate: string;
  amount: number;
  paymentMethod: string;
}

export const subscriptionService = {
  subscribe: async (planType: 'MONTHLY' | 'ANNUAL', paymentMethod: string): Promise<Subscription> => {
    const response = await api.post('/api/subscriptions/subscribe', {
      planType,
      paymentMethod
    });
    return response.data;
  },

  getMySubscription: async (): Promise<Subscription | null> => {
    try {
      const response = await api.get('/api/subscriptions/my-subscription');
      return response.data;
    } catch (error) {
      return null;
    }
  },

  checkStatus: async (): Promise<boolean> => {
    const response = await api.get('/api/subscriptions/status');
    return response.data.hasActiveSubscription;
  },

  cancel: async (): Promise<void> => {
    await api.delete('/api/subscriptions/cancel');
  },
  canAccessProgram: async (programId: number): Promise<boolean> => {
  try {
    const response = await api.get(`/api/subscriptions/can-access-program/${programId}`);
    return response.data;
  } catch {
    return false;
  }
},

canAccessNutritionPlan: async (planId: number): Promise<boolean> => {
  try {
    const response = await api.get(`/api/subscriptions/can-access-nutrition/${planId}`);
    return response.data;
  } catch {
    return false;
  }
},
};
