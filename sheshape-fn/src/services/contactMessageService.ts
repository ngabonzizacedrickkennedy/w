import { api,} from '@/lib/api';
import { ContactMessage } from '@/types/contact';

export const contactMessageService = {
  getAllMessages: async (): Promise<ContactMessage[]> => {
    const response = await api.get('/api/contact-messages');
    return response.data;
  },

  getUnreadMessages: async (): Promise<ContactMessage[]> => {
    const response = await api.get('/api/contact-messages/unread');
    return response.data;
  },

  getUnreadCount: async (): Promise<number> => {
    const response = await api.get('/api/contact-messages/unread-count');
    return response.data.count;
  },

  markAsRead: async (id: number): Promise<ContactMessage> => {
    const response = await api.patch(`/api/contact-messages/${id}/read`);
    return response.data;
  },
};