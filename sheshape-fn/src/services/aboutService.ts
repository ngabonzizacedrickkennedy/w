import { api } from '@/lib/api';

export interface AboutSettings {
  id?: number;
  heroTitle: string;
  heroDescription: string;
  heroButtonText: string;
  heroButtonLink: string;
  storyTitle: string;
  storyParagraph1: string;
  storyParagraph2: string;
  storyParagraph3: string;
  storyImageUrl?: string;
  storyBadgeTitle: string;
  storyBadgeSubtitle: string;
  valuesTitle: string;
  valuesDescription: string;
  teamTitle: string;
  teamDescription: string;
  ctaTitle: string;
  ctaDescription: string;
  ctaButton1Text: string;
  ctaButton1Link: string;
  ctaButton2Text: string;
  ctaButton2Link: string;
}

export const aboutService = {
  async getAboutSettings(): Promise<AboutSettings> {
    const response = await api.get<AboutSettings>('/api/about');
    return response.data;
  },

  async updateAboutSettings(data: AboutSettings): Promise<AboutSettings> {
    const response = await api.put<AboutSettings>('/api/about', data);
    return response.data;
  },

  async updateStoryImage(image: File): Promise<AboutSettings> {
    const formData = new FormData();
    formData.append('image', image);
    
    const response = await api.post<AboutSettings>('/api/about/story-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  }
};