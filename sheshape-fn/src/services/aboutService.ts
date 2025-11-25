import { api } from '@/lib/api';

export interface AboutSettings {
  id?: number;
  title?: string;
  heroTitle: string;
  heroDescription: string;
  heroButtonText: string;
  heroButtonLink: string;
  mission?: string;
  vision?: string;
  storyTitle: string;
  storyParagraph1: string;
  storyParagraph2: string;
  storyParagraph3: string;
  storyImageUrl?: string;
  storyImageKey?: string;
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

  async updateStoryImage(image: File): Promise<string> {
    const formData = new FormData();
    formData.append('image', image);
    
    try {
      const response = await api.post<{
        imageUrl: string;
        fileKey: string;
        message: string;
      }>('/api/uploads/about-story-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      return response.data.imageUrl;
    } catch (error: any) {
      console.error('About story image upload failed:', error);
      
      if (error.response?.status === 401) {
        throw new Error('Authentication required. Please log in as admin.');
      } else if (error.response?.status === 403) {
        throw new Error('Permission denied. Admin role required.');
      } else if (error.response?.status === 413) {
        throw new Error('File too large. Maximum size is 5MB.');
      } else if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      } else {
        throw new Error('Image upload failed. Please try again.');
      }
    }
  }
};