// src/components/common/NotificationDropdown.tsx
"use client";

import React, { useState } from 'react';
import { useNotifications } from '@/context/NotificationContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bell, Check, X, Dumbbell, Package, Users, UserPlus, BookPlus, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'react-toastify';

const getNotificationIcon = (type: string) => {
  switch (type) {
    case 'PROGRAM_CREATED':
      return <Dumbbell className="h-4 w-4" />;
    case 'SESSION_ADDED':
      return <BookPlus className="h-4 w-4" />;
    case 'USER_ENROLLED':
      return <Users className="h-4 w-4" />;
    case 'ORDER_PLACED':
      return <Package className="h-4 w-4" />;
    case 'USER_REGISTERED':
      return <UserPlus className="h-4 w-4" />;
    default:
      return <Bell className="h-4 w-4" />;
  }
};

const getNotificationColor = (type: string) => {
  switch (type) {
    case 'PROGRAM_CREATED':
      return 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300';
    case 'SESSION_ADDED':
      return 'bg-purple-100 text-purple-600 dark:bg-purple-900 dark:text-purple-300';
    case 'USER_ENROLLED':
      return 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-300';
    case 'ORDER_PLACED':
      return 'bg-orange-100 text-orange-600 dark:bg-orange-900 dark:text-orange-300';
    case 'USER_REGISTERED':
      return 'bg-pink-100 text-pink-600 dark:bg-pink-900 dark:text-pink-300';
    case 'SUCCESS':
      return 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-300';
    case 'WARNING':
      return 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900 dark:text-yellow-300';
    case 'ERROR':
      return 'bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-300';
    default:
      return 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300';
  }
};

export function NotificationDropdown() {
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();

  const [isOpen, setIsOpen] = useState(false);

  /**
   * Handle notification click - mark as read and delete
   */
  const handleNotificationClick = async (notificationId: number, isRead: boolean) => {
    try {
      if (!isRead) {
        // Mark as read first
        await markAsRead(notificationId);
      }
      // Then delete it (auto-remove after viewing)
      await deleteNotification(notificationId);
      toast.success('Notification dismissed');
    } catch (error) {
      console.error('Failed to handle notification:', error);
      toast.error('Failed to dismiss notification');
    }
  };

  /**
   * Handle mark all as read and delete all
   */
  const handleMarkAllAsReadAndDelete = async () => {
    try {
      // Mark all as read
      await markAllAsRead();
      
      // Delete all notifications
      const deletePromises = notifications.map(n => deleteNotification(n.id));
      await Promise.all(deletePromises);
      
      toast.success('All notifications cleared');
      setIsOpen(false);
    } catch (error) {
      console.error('Failed to clear all notifications:', error);
      toast.error('Failed to clear notifications');
    }
  };

  /**
   * Handle individual notification deletion
   */
  const handleDelete = async (e: React.MouseEvent, notificationId: number) => {
    e.stopPropagation(); // Prevent dropdown item click
    try {
      await deleteNotification(notificationId);
      toast.success('Notification deleted');
    } catch (error) {
      console.error('Failed to delete notification:', error);
      toast.error('Failed to delete notification');
    }
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white animate-pulse">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-96">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span className="font-semibold">Notifications</span>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleMarkAllAsReadAndDelete}
              className="h-8 px-2 text-xs"
            >
              <Check className="h-3 w-3 mr-1" />
              Clear All
            </Button>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <Bell className="h-12 w-12 text-gray-300 dark:text-gray-600 mb-3" />
            <p className="text-sm text-muted-foreground font-medium">No notifications</p>
            <p className="text-xs text-muted-foreground mt-1">
              You're all caught up!
            </p>
          </div>
        ) : (
          <ScrollArea className="h-[400px]">
            <div className="space-y-1 p-1">
              {notifications.map((notification) => (
                <DropdownMenuItem
                  key={notification.id}
                  className={cn(
                    'flex items-start gap-3 p-3 cursor-pointer transition-all duration-200 hover:bg-accent rounded-lg',
                    !notification.isRead && 'bg-blue-50 dark:bg-blue-950/30 border-l-4 border-blue-500'
                  )}
                  onClick={() => handleNotificationClick(notification.id, notification.isRead)}
                >
                  {/* Icon */}
                  <div
                    className={cn(
                      'flex-shrink-0 rounded-full p-2 mt-1',
                      getNotificationColor(notification.type)
                    )}
                  >
                    {getNotificationIcon(notification.type)}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-foreground leading-tight">
                        {notification.title}
                      </p>
                      {!notification.isRead && (
                        <div className="flex-shrink-0 w-2 h-2 rounded-full bg-blue-500 mt-1" />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {notification.message}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(notification.createdAt), {
                          addSuffix: true,
                        })}
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => handleDelete(e, notification.id)}
                        className="h-6 w-6 p-0 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900 dark:hover:text-red-300"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </DropdownMenuItem>
              ))}
            </div>
          </ScrollArea>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}