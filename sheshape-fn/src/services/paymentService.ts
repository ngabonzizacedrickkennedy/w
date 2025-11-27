import { api } from '@/lib/api';
import { PaymentMethodDto, ClientPaymentAccountDto } from '@/types/payment';

export const paymentMethodService = {
  // Provider (Trainer/Nutritionist/Admin) methods
  async createPaymentMethod(data: FormData): Promise<PaymentMethodDto> {
    const response = await api.post('/api/payment-methods', data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  async updatePaymentMethod(id: number, data: FormData): Promise<PaymentMethodDto> {
    const response = await api.put(`/api/payment-methods/${id}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  async deletePaymentMethod(id: number): Promise<void> {
    await api.delete(`/api/payment-methods/${id}`);
  },

  async getMyPaymentMethods(): Promise<PaymentMethodDto[]> {
    const response = await api.get('/api/payment-methods/my-methods');
    return response.data;
  },

  async getPaymentMethodsByOwner(ownerId: number): Promise<PaymentMethodDto[]> {
    const response = await api.get(`/api/payment-methods/owner/${ownerId}`);
    return response.data;
  },

  async toggleActive(id: number): Promise<PaymentMethodDto> {
    const response = await api.put(`/api/payment-methods/${id}/toggle-active`);
    return response.data;
  }
};

export const clientPaymentAccountService = {
  // Client payment account methods
  async addAccount(data: ClientPaymentAccountDto): Promise<ClientPaymentAccountDto> {
    const response = await api.post('/api/client-payment-accounts', data);
    return response.data;
  },

  async updateAccount(id: number, data: ClientPaymentAccountDto): Promise<ClientPaymentAccountDto> {
    const response = await api.put(`/api/client-payment-accounts/${id}`, data);
    return response.data;
  },

  async deleteAccount(id: number): Promise<void> {
    await api.delete(`/api/client-payment-accounts/${id}`);
  },

  async getMyAccounts(): Promise<ClientPaymentAccountDto[]> {
    const response = await api.get('/api/client-payment-accounts/my-accounts');
    return response.data;
  },

  async setDefaultAccount(id: number): Promise<ClientPaymentAccountDto> {
    const response = await api.put(`/api/client-payment-accounts/${id}/set-default`);
    return response.data;
  }
};