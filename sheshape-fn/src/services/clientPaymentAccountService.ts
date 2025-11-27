// sheshape-fn/src/services/clientPaymentAccountService.ts
import { api } from '@/lib/api';

export interface ClientPaymentAccount {
  id: number;
  userId?: number;
  type: 'MOBILE_MONEY' | 'BANK_ACCOUNT' | 'CREDIT_CARD' | 'DEBIT_CARD' | 'PAYPAL'; // CHANGED FROM accountType
  accountNumber: string;
  accountName?: string;
  isDefault: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ClientPaymentAccountFormData {
  type: 'MOBILE_MONEY' | 'BANK_ACCOUNT' | 'CREDIT_CARD' | 'DEBIT_CARD' | 'PAYPAL'; // CHANGED FROM accountType
  accountNumber: string;
  accountName?: string;
  isDefault?: boolean;
}

export const clientPaymentAccountService = {
  async addAccount(data: ClientPaymentAccountFormData): Promise<ClientPaymentAccount> {
    const response = await api.post('/api/client-payment-accounts', data);
    return response.data;
  },

  async updateAccount(id: number, data: ClientPaymentAccountFormData): Promise<ClientPaymentAccount> {
    const response = await api.put(`/api/client-payment-accounts/${id}`, data);
    return response.data;
  },

  async deleteAccount(id: number): Promise<void> {
    await api.delete(`/api/client-payment-accounts/${id}`);
  },

  async getMyAccounts(): Promise<ClientPaymentAccount[]> {
    const response = await api.get('/api/client-payment-accounts/my-accounts');
    return response.data;
  },

  async setDefaultAccount(id: number): Promise<ClientPaymentAccount> {
    const response = await api.put(`/api/client-payment-accounts/${id}/set-default`);
    return response.data;
  }
};