import { api } from '@/lib/api';
import { User } from '@/types/user';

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
  user?: User;
  message: string;
}

export const twoFactorService = {
  async sendCode(email: string): Promise<void> {
    await api.post('/api/auth/2fa/send', { email });
  },

  async verifyCode(email: string, code: string): Promise<VerifyCodeResponse> {
    const response = await api.post('/api/auth/2fa/verify', { email, code });
    return response.data.data;
  },
};