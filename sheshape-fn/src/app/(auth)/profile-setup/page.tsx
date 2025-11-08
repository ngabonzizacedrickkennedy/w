'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import  {ProfileSetupForm}  from '@/components/auth/ProfileSetupForm';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { CartDrawer } from '@/components/shop/CartDrawer';

// CRITICAL: Helper function to get proper redirect based on user role
const getRoleBasedRedirect = (role: string): string => {
  if (role === "ADMIN") {
    return "/admin";
  }
  
  if (role === "NUTRITIONIST") {
    return "/nutritionist/dashboard";
  }
  
  if (role === "TRAINER") {
    return "/dashboard";
  }
  
  // Default for CLIENT and others
  return "/dashboard";
};

export default function ProfileSetupPage() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const router = useRouter();

  // If user is not authenticated, redirect to login
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
    
    // If user has already completed profile setup, redirect to appropriate dashboard
    if (!isLoading && isAuthenticated && user?.profile?.firstName) {
      // FIXED: Use role-based redirect instead of hardcoded /dashboard
      const redirectPath = getRoleBasedRedirect(user.role);
      router.push(redirectPath);
    }
  }, [isAuthenticated, isLoading, router, user]);

  // Show loading state
  if (isLoading || (isAuthenticated && user?.profile?.firstName)) {
    return (
      <div className="flex h-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Only render setup form if authenticated and profile not set up
  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-neutral-50 py-12 px-4 sm:px-6 lg:px-8">
      <ProfileSetupForm />
      
      {/* Cart drawer for global access */}
      <CartDrawer />
    </div>
  );
}