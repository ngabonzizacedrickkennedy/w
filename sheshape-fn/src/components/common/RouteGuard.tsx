// src/components/common/RouteGuard.tsx
"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { User } from "@/types/user";

interface RouteGuardProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  requireRole?: string;
  allowedRoles?: string[];
  requireCompleteProfile?: boolean;
  redirectTo?: string;
}

// CRITICAL: Helper function to get proper redirect based on user role
const getRoleBasedRedirect = (user: User | null): string => {
  if (!user) return "/login";
  
  if (user.role === "ADMIN") {
    return "/admin";
  }
  
  if (user.role === "NUTRITIONIST") {
    return "/nutritionist/dashboard";
  }
  
  if (user.role === "TRAINER") {
    return "/trainer/dashboard";
  }
  
  // Default for CLIENT and others
  return "/dashboard";
};

export function RouteGuard({
  children,
  requireAuth = true,
  requireRole,
  allowedRoles,
  requireCompleteProfile = false,
  redirectTo = "/login",
}: RouteGuardProps) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Don't do anything while loading
    if (isLoading) return;

    // Check authentication requirement
    if (requireAuth && !isAuthenticated) {
      router.push(redirectTo);
      return;
    }

    // Check role requirement - FIXED TO SUPPORT allowedRoles
    if (requireRole && user?.role !== requireRole) {
      // Redirect based on user's actual role using helper function
      const redirectPath = getRoleBasedRedirect(user);
      router.push(redirectPath);
      return;
    }

    // NEW: Check allowedRoles
    if (allowedRoles && allowedRoles.length > 0 && user) {
      if (!allowedRoles.includes(user.role)) {
        console.log(
          "❌ Role not allowed. Allowed:",
          allowedRoles,
          "Got:",
          user.role
        );
        // Redirect based on user's actual role using helper function
        const redirectPath = getRoleBasedRedirect(user);
        router.push(redirectPath);
        return;
      }
    }

    // Check complete profile requirement - skip for ADMIN and TRAINER
    if (
      requireCompleteProfile &&
      user &&
      user.role !== "ADMIN" &&
      user.role !== "TRAINER" &&
      (!user.profile?.firstName || !user.profile?.lastName)
    ) {
      router.push("/profile-setup");
      return;
    }

    // Only redirect from profile-setup if profile is complete
    if (
      pathname === "/profile-setup" &&
      user &&
      user.profile?.firstName &&
      user.profile?.lastName
    ) {
      // Use helper function for proper role-based redirect
      const redirectPath = getRoleBasedRedirect(user);
      router.push(redirectPath);
      return;
    }
  }, [
    user,
    isAuthenticated,
    isLoading,
    requireAuth,
    requireRole,
    allowedRoles,
    requireCompleteProfile,
    redirectTo,
    router,
    pathname,
  ]);

  // Show loading spinner while checking auth
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // If not authenticated and auth is required, don't render anything
  if (requireAuth && !isAuthenticated) {
    return null;
  }

  // If role is required and user doesn't have it, don't render anything
  if (requireRole && user?.role !== requireRole) {
    return null;
  }

  // NEW: Check allowedRoles
  if (allowedRoles && allowedRoles.length > 0 && user) {
    if (!allowedRoles.includes(user.role)) {
      return null;
    }
  }

  // Check profile completion (skip for ADMIN and TRAINER)
  if (
    requireCompleteProfile &&
    user &&
    user.role !== "ADMIN" &&
    user.role !== "TRAINER" &&
    (!user.profile?.firstName || !user.profile?.lastName)
  ) {
    return null;
  }

  // All checks passed, render children
  return <>{children}</>;
}