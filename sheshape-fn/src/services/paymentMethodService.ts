// sheshape-fn/src/services/paymentMethodService.ts
import { api } from '@/lib/api';

export interface PaymentMethod {
  id: number;
  ownerId: number;
  ownerName?: string;
  ownerEmail?: string;
  name: string;
  type: 'MOBILE_MONEY' | 'BANK_ACCOUNT' | 'CREDIT_CARD' | 'PAYPAL' | 'OTHER';
  accountNumber: string;
  logoUrl?: string;
  instructions?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentMethodFormData {
  name: string;
  type: 'MOBILE_MONEY' | 'BANK_ACCOUNT' | 'CREDIT_CARD' | 'PAYPAL' | 'OTHER';
  accountNumber: string;
  instructions?: string;
}

export const paymentMethodService = {
  async createPaymentMethod(data: PaymentMethodFormData, logo?: File): Promise<PaymentMethod> {
    const formData = new FormData();
    
    // Add JSON data as a properly formatted Blob
    const jsonBlob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    formData.append('data', jsonBlob);
    
    // Add logo if provided
    if (logo) {
      formData.append('logo', logo);
    }

    const response = await api.post('/api/payment-methods', formData, {
      headers: { 
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  async updatePaymentMethod(id: number, data: PaymentMethodFormData, logo?: File): Promise<PaymentMethod> {
    const formData = new FormData();
    
    // Add JSON data as a properly formatted Blob
    const jsonBlob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    formData.append('data', jsonBlob);
    
    // Add logo if provided
    if (logo) {
      formData.append('logo', logo);
    }

    const response = await api.put(`/api/payment-methods/${id}`, formData, {
      headers: { 
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  async deletePaymentMethod(id: number): Promise<void> {
    await api.delete(`/api/payment-methods/${id}`);
  },

  async getMyPaymentMethods(): Promise<PaymentMethod[]> {
    const response = await api.get('/api/payment-methods/my-methods');
    return response.data;
  },

  async getPaymentMethodsByOwner(ownerId: number): Promise<PaymentMethod[]> {
    const response = await api.get(`/api/payment-methods/owner/${ownerId}`);
    return response.data;
  },

  async toggleActive(id: number): Promise<PaymentMethod> {
    const response = await api.put(`/api/payment-methods/${id}/toggle-active`);
    return response.data;
  }
};