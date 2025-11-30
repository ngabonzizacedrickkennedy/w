"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { User, UserProfile } from "@/types/user";
import { authService } from "@/services/authService";
import { twoFactorService } from '@/services/twoFactorService';
import {
  profileService,
  ProfileSetupRequest,
  ProfileUpdateRequest,
  ProfileResponse,
} from "@/services/profileService";
import { api } from "@/lib/api";
import { toast } from "react-toastify";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    username: string,
    email: string,
    password: string,
    role?: string
  ) => Promise<void>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => Promise<void>;
  setupProfile: (profileData: ProfileSetupRequest) => Promise<void>;
  updateProfile: (profileData: ProfileUpdateRequest) => Promise<void>;
  uploadProfileImage: (file: File) => Promise<string>;
  requestPasswordReset: (email: string) => Promise<void>;
  resetPassword: (token: string, password: string) => Promise<void>;
  updatePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Fetch current user data
  const fetchCurrentUser = async () => {
    try {
      setIsLoading(true);
      const userData = await authService.getCurrentUser();

      // CRITICAL FIX: Ensure userData has all required properties with safe defaults
      const completeUserData: User = {
        id: userData.id,
        username: userData.username,
        email: userData.email,
        role: userData.role,
        isActive: userData.isActive ?? true, 
        profileCompleted: userData.profileCompleted || false,
        createdAt: userData.createdAt,
        updatedAt: userData.updatedAt,
        // SAFE: Set profile to undefined if null, rather than keeping null
        profile: userData.profile || undefined,
      };

      setUser(completeUserData);
    } catch (error) {
      console.error("Failed to fetch user data:", error);
      localStorage.removeItem("token");
      delete api.defaults.headers.common["Authorization"];
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  // Check if user is already logged in on mount
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      // Set token in axios defaults immediately
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      fetchCurrentUser();
    } else {
      setIsLoading(false);
    }
  }, []);

  // Set up axios interceptors for authentication
  useEffect(() => {
    // Add token to requests
    const requestInterceptor = api.interceptors.request.use((config) => {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Handle 401 unauthorized responses
    const responseInterceptor = api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Clear token and user data on authentication errors
          localStorage.removeItem("token");
          delete api.defaults.headers.common["Authorization"];
          setUser(null);

          // Only redirect if not already on an auth page
          const path = window.location.pathname;
          if (
            !path.includes("/login") &&
            !path.includes("/register") &&
            !path.includes("/forgot-password")
          ) {
            toast.error("Your session has expired. Please log in again.");
            router.push("/login");
          }
        }
        return Promise.reject(error);
      }
    );

    // Cleanup interceptors
    return () => {
      api.interceptors.request.eject(requestInterceptor);
      api.interceptors.response.eject(responseInterceptor);
    };
  }, [router]);

  // ENHANCED: Safe redirect path with null checks + NUTRITIONIST support
  const getRedirectPath = (userData: User) => {
  console.log("Getting redirect path for user:", userData);

  // Admin users always go to admin dashboard
  if (userData.role === "ADMIN") {
    return "/admin";
  }

  // TRAINER users go to trainer dashboard (NO profile setup required)
  if (userData.role === "TRAINER") {
    return "/dashboard";
  }

  // NUTRITIONIST users go to nutritionist dashboard (NO profile setup required)
  if (userData.role === "NUTRITIONIST") {
    return "/nutritionist/dashboard";
  }

  // CLIENT: Check profile completion before redirecting
  if (userData.role === "CLIENT") {
    if (!userData.profileCompleted) {
      console.log("Client profile not completed, redirecting to profile setup");
      return "/profile-setup";
    }
    console.log("Client profile completed, redirecting to dashboard");
    return "/dashboard";
  }

  // Fallback
  return "/dashboard";
};

  // ENHANCED: Login function with better error handling and sequencing
const login = async (email: string, password: string) => {
  try {
    setIsLoading(true);
    
    // Step 1: Call the login endpoint
    const response = await authService.login(email, password);
    const { token, role: userRole } = response;

    // Step 2: IMMEDIATELY set token in localStorage AND axios headers
    localStorage.setItem("token", token);
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

    // Step 3: NOW fetch user data (token is set, so request will be authenticated)
    const userResponse = await api.get('/api/auth/me');
    const userData: User = userResponse.data;

    // Helper function to determine redirect path
    const getRedirectPath = (user: User): string => {
      if (user.role === "ADMIN") return "/admin";
      if (user.role === "TRAINER") return "dashboard";
      if (user.role === "NUTRITIONIST") return "/nutritionist/dashboard";
      if (user.role === "CLIENT") {
        return user.profileCompleted ? "/dashboard" : "/profile-setup";
      }
      return "/dashboard";
    };

    // ADMIN: Skip 2FA, redirect immediately to admin dashboard
    if (userData.role === "ADMIN") {
      setUser(userData);
      toast.success('Welcome back, Admin!');
      router.push('/admin');
      return;
    }

    // User with assigned role AND completed profile: Skip 2FA, go to dashboard
    if (userData.role && userData.profileCompleted) {
      setUser(userData);
      const redirectPath = getRedirectPath(userData);
      toast.success('Login successful!');
      router.push(redirectPath);
      return;
    }

    // User with role but NOT completed profile: Skip 2FA, go to profile setup
    if (userData.role && !userData.profileCompleted) {
      setUser(userData);
      toast.success('Please complete your profile setup');
      router.push('/profile-setup');
      return;
    }

    // NO ROLE or pending authority: Need 2FA
    await twoFactorService.sendCode(email);
    toast.success("Verification code sent to your email");
    router.push(`/verify-2fa?email=${encodeURIComponent(email)}`);
    
 } catch (error: any) {
    // Clear any partial auth state
    localStorage.removeItem("token");
    delete api.defaults.headers.common["Authorization"];
    setUser(null);
    
    // Don't log to console - just throw for component handling
    throw new Error("Invalid email or password. Please try again.");
  } finally {
    setIsLoading(false);
  }
};
  // Register function
  // Register function
// Register function
const register = async (
  username: string,
  email: string,
  password: string
) => {
  try {
    setIsLoading(true);
    await authService.register({ username, email, password });
    toast.success("Registration successful! Please log in.");
    router.push("/login");
  } catch (error: any) {
    // Don't log to console - just extract and show toast
    const errorMessage = error.message || 
                        error.response?.data?.message || 
                        error.response?.data?.error ||
                        "Registration failed. Please try again.";
    
    toast.error(errorMessage);
    // Re-throw so RegisterForm can also handle it
    throw error;
  } finally {
    setIsLoading(false);
  }
};

  // Logout function
  const logout = () => {
    localStorage.removeItem("token");
    delete api.defaults.headers.common["Authorization"];
    setUser(null);
    toast.info("You have been logged out");
    router.push("/login");
  };

  // Update user function
  const updateUser = async (userData: Partial<User>) => {
    if (!user) throw new Error("No user is logged in");

    try {
      setIsLoading(true);
      setUser((prevUser) => (prevUser ? { ...prevUser, ...userData } : null));
      toast.success("User updated successfully");
    } catch (error) {
      console.error("User update failed:", error);
      toast.error("Failed to update user");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Setup profile function
  const setupProfile = async (profileData: ProfileSetupRequest) => {
    try {
      setIsLoading(true);
      if (!user) throw new Error("No user is logged in");

      const updatedProfile = await profileService.setupProfile(profileData);

      // Update user with profile completed status
      const updatedUser: User = {
        ...user,
        profileCompleted: true,
        profile: updatedProfile as UserProfile,
      };

      setUser(updatedUser);
      toast.success("Profile setup completed successfully");

      // Redirect to appropriate page
      const redirectPath = getRedirectPath(updatedUser);
      router.push(redirectPath);
    } catch (error) {
      console.error("Profile setup failed:", error);
      toast.error("Failed to setup profile");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Update profile function
  const updateProfile = async (profileData: ProfileUpdateRequest) => {
    try {
      setIsLoading(true);
      if (!user) throw new Error("No user is logged in");

      const updatedProfile = await profileService.updateProfile(profileData);

      setUser((prevUser) =>
        prevUser
          ? {
              ...prevUser,
              profile: updatedProfile as UserProfile,
            }
          : null
      );

      toast.success("Profile updated successfully");
    } catch (error) {
      console.error("Profile update failed:", error);
      toast.error("Failed to update profile");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Upload profile image function
  const uploadProfileImage = async (file: File): Promise<string> => {
    try {
      setIsLoading(true);
      if (!user) throw new Error("No user is logged in");

      const response = await profileService.uploadProfilePicture(file);

      // Update user profile with new image URL
      setUser((prevUser) =>
        prevUser && prevUser.profile
          ? {
              ...prevUser,
              profile: {
                ...prevUser.profile,
                profilePictureUrl: response.profilePictureUrl,
              },
            }
          : prevUser
      );

      toast.success("Profile image updated successfully");
      return response.profilePictureUrl;
    } catch (error) {
      console.error("Profile image upload failed:", error);
      toast.error("Failed to upload profile image");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Password reset functions
  const requestPasswordReset = async (email: string) => {
    try {
      setIsLoading(true);
      await authService.requestPasswordReset(email);
      toast.success("Password reset email sent");
    } catch (error) {
      console.error("Password reset request failed:", error);
      toast.error("Failed to send password reset email");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = async (token: string, password: string) => {
    try {
      setIsLoading(true);
      await authService.resetPassword(token, password);
      toast.success("Password reset successful");
      router.push("/login");
    } catch (error) {
      console.error("Password reset failed:", error);
      toast.error("Failed to reset password");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const updatePassword = async (
    currentPassword: string,
    newPassword: string
  ) => {
    try {
      setIsLoading(true);
      await authService.updatePassword(currentPassword, newPassword);
      toast.success("Password updated successfully");
    } catch (error) {
      console.error("Password update failed:", error);
      toast.error("Failed to update password");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const contextValue: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    updateUser,
    setupProfile,
    updateProfile,
    uploadProfileImage,
    requestPasswordReset,
    resetPassword,
    updatePassword,
  };

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}