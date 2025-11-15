import { api } from '@/lib/api';

export interface SendCodeRequest {
  email: string;
}

export interface VerifyCodeRequest {
  email: string;
  code: string;
}

export interface VerifyCodeResponse {
  verified: boolean;
  token?: string;
  message: string;
}

export const twoFactorService = {
  async sendCode(email: string): Promise<void> {
    await api.post('/api/auth/2fa/send', { email });
  },

  async verifyCode(email: string, code: string): Promise<VerifyCodeResponse> {
    const response = await api.post<VerifyCodeResponse>('/api/auth/2fa/verify', { email, code });
    return response.data;
  },
};