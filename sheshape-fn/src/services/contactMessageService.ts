import { api } from '@/lib/api';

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

export const contactMessageService = {
  async getAllMessages(): Promise<ContactMessage[]> {
    const response = await api.get('/api/contact-messages');
    return response.data;
  },

  async getUnreadMessages(): Promise<ContactMessage[]> {
    const response = await api.get('/api/contact-messages/unread');
    return response.data;
  },

  async getUnreadCount(): Promise<number> {
    const response = await api.get('/api/contact-messages/unread-count');
    return response.data.count;
  },

  async markAsRead(id: number): Promise<ContactMessage> {
    const response = await api.patch(`/api/contact-messages/${id}/read`);
    return response.data;
  },
};