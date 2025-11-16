'use client';

import { useState, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getInitials } from '@/lib/utils';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { api } from '@/lib/api';

interface User {
  id: number;
  username: string;
  email: string;
  role: string | null;
  profile?: {
    firstName?: string;
    lastName?: string;
    profilePictureUrl?: string;
  };
}

export function AdminActiveUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/api/users');
      setUsers(response.data.slice(0, 5));
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getRoleColor = (role: string | null) => {
    if (!role) return 'text-neutral-600';
    
    switch (role.toUpperCase()) {
      case 'CLIENT':
        return 'text-blue-600';
      case 'TRAINER':
        return 'text-green-600';
      case 'NUTRITIONIST':
        return 'text-purple-600';
      case 'ADMIN':
        return 'text-red-600';
      default:
        return 'text-neutral-600';
    }
  };

  const getDisplayName = (user: User) => {
    if (user.profile?.firstName && user.profile?.lastName) {
      return `${user.profile.firstName} ${user.profile.lastName}`;
    }
    return user.username;
  };

  const getRoleDisplay = (role: string | null) => {
    return role || 'PENDING';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <LoadingSpinner />
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No users found
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {users.map((user) => (
        <div key={user.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
          <div className="flex items-center">
            <Avatar className="h-10 w-10">
              <AvatarImage src={user.profile?.profilePictureUrl} alt={getDisplayName(user)} />
              <AvatarFallback>{getInitials(getDisplayName(user))}</AvatarFallback>
            </Avatar>
            <div className="ml-3">
              <p className="text-sm font-medium">{getDisplayName(user)}</p>
              <p className="text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>
          <div className="text-right">
            <p className={`text-xs font-medium ${getRoleColor(user.role)}`}>
              {getRoleDisplay(user.role)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}