import { api } from '@/lib/api';

interface ContactFormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  readAt?: string;
}

interface FAQ {
  id: string;
  question: string;
  answer: string;
  category?: string;
  order?: number;
  createdAt?: string;
  updatedAt?: string;
}

export const contactService = {
  // Submit contact form
  async submitContactForm(data: ContactFormData): Promise<void> {
    await api.post('/api/contact', data);
  },
  
  // Get FAQ items 
  async getFAQs(): Promise<FAQ[]> {
    const response = await api.get('/api/faqs');
    return response.data;
  },

  // ADMIN - Get all messages
  async getAllMessages(): Promise<ContactMessage[]> {
    const response = await api.get('/api/contact/messages');
    return response.data;
  },

  // ADMIN - Get unread messages
  async getUnreadMessages(): Promise<ContactMessage[]> {
    const response = await api.get('/api/contact/messages/unread');
    return response.data;
  },

  // ADMIN - Get unread count
  async getUnreadCount(): Promise<number> {
    const response = await api.get('/api/contact/messages/unread-count');
    return response.data.count;
  },

  // ADMIN - Mark message as read
  async markMessageAsRead(id: number): Promise<ContactMessage> {
    const response = await api.patch(`/api/contact/messages/${id}/read`);
    return response.data;
  }
};