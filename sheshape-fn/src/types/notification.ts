export interface Notification {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
  relatedId?: number;
}

export enum NotificationType {
  APPOINTMENT = 'APPOINTMENT',
  WORKOUT = 'WORKOUT',
  MESSAGE = 'MESSAGE',
  PAYMENT = 'PAYMENT',
  SYSTEM = 'SYSTEM',
}

export interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  fetchNotifications: () => Promise<void>;
  markAsRead: (notificationId: number) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (notificationId: number) => Promise<void>;
}