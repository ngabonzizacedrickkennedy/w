import { api } from '@/lib/api';
import { HomeSettings } from '@/types/feedback';

export const homeSettingsService = {
  async getHomeSettings(): Promise<HomeSettings> {
    const response = await api.get<HomeSettings>('/api/home-settings');
    return response.data;
  },

  async updateHeroImage(image: File): Promise<HomeSettings> {
    const formData = new FormData();
    formData.append('image', image);
    
    const response = await api.post<HomeSettings>('/api/home-settings/hero-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  async updateCtaBackground(image: File): Promise<HomeSettings> {
    const formData = new FormData();
    formData.append('image', image);
    
    const response = await api.post<HomeSettings>('/api/home-settings/cta-background', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  }
};