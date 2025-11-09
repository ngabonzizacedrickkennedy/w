import { api } from '@/lib/api';
import { Feedback, FeedbackStats } from '@/types/feedback';

export const feedbackService = {
  async createFeedback(data: {
    programId?: number;
    isTransformed?: boolean;
    rating?: number;
    story?: string;
    beforeImage?: File;
    afterImage?: File;
  }): Promise<Feedback> {
    const formData = new FormData();
    
    if (data.programId) formData.append('programId', data.programId.toString());
    if (data.isTransformed !== undefined) formData.append('isTransformed', data.isTransformed.toString());
    if (data.rating) formData.append('rating', data.rating.toString());
    if (data.story) formData.append('story', data.story);
    if (data.beforeImage) formData.append('beforeImage', data.beforeImage);
    if (data.afterImage) formData.append('afterImage', data.afterImage);
    
    const response = await api.post<Feedback>('/api/feedbacks', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  },

  async getMyFeedbacks(): Promise<Feedback[]> {
    const response = await api.get<Feedback[]>('/api/feedbacks/my-feedbacks');
    return response.data;
  },

  async getSuccessStories(): Promise<Feedback[]> {
    const response = await api.get<Feedback[]>('/api/feedbacks/success-stories');
    return response.data;
  },

  async getStats(): Promise<FeedbackStats> {
    const response = await api.get<FeedbackStats>('/api/feedbacks/stats');
    return response.data;
  }
};