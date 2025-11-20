import { api } from '@/lib/api';
import { CompanySettings } from '@/types/settings';

export const companySettingsService = {
  async getCompanySettings(): Promise<CompanySettings> {
    const response = await api.get<CompanySettings>('/api/company-settings');
    return response.data;
  },

  async updateCompanySettings(settings: CompanySettings): Promise<CompanySettings> {
    const response = await api.put<CompanySettings>('/api/company-settings', settings);
    return response.data;
  }
};