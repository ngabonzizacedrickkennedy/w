// src/lib/api.ts - CRITICAL FIX for console errors
import axios, { AxiosError, AxiosResponse } from 'axios';

// Create axios instance
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds timeout
});

// ENHANCED: Better error logging with context
interface ApiErrorContext {
  url?: string;
  method?: string;
  status?: number;
  message?: string;
}

// ✅ CRITICAL FIX: Helper function to check if error should be silenced
const shouldSilenceError = (error: AxiosError): boolean => {
  const status = error.response?.status;
  const url = error.config?.url;
  const errorData = error.response?.data as any;
  const errorMessage = errorData?.message || '';

  // ✅ Silence 400 errors for "already enrolled" scenarios
  if (status === 400 && url?.includes('/programs/') && url?.includes('/purchase')) {
    if (
      errorMessage === 'ALREADY_ENROLLED' ||
      errorMessage.includes('already has this gym program') ||
      errorMessage.includes('already enrolled')
    ) {
      return true; // Don't log - this is expected behavior
    }
  }

  return false;
};

const logApiError = (error: AxiosError, context: ApiErrorContext = {}) => {
  const responseData = error.response?.data;
  
  // Don't log if data is empty object
  if (!responseData || 
      (typeof responseData === 'object' && Object.keys(responseData).length === 0)) {
    return;
  }

  const errorInfo = {
    url: error.config?.url || context.url || 'unknown',
    method: (error.config?.method?.toUpperCase() || context.method || 'unknown'),
    status: error.response?.status || context.status || 'unknown',
    message: error.message || context.message || 'No error message',
    data: responseData,
    errorType: error.response ? 'HTTP_ERROR' : error.request ? 'NETWORK_ERROR' : 'REQUEST_SETUP_ERROR'
  };

  console.error('API Error Details:', errorInfo);
};
// Request interceptor - add token and logging
api.interceptors.request.use(
  (config) => {
    // ✅ Only access localStorage in browser environment
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    
    // Log outgoing requests in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`🌐 ${config.method?.toUpperCase()} ${config.url}`);
    }
    
    return config;
  },
  (error) => {
    // ✅ Better error handling for server vs client
    if (typeof window === 'undefined') {
      // Server-side error
      console.error('Server-side request error:', error.message);
    } else {
      // Client-side error
      console.error('⚙️ Request configuration error:', error.message);
    }
    return Promise.reject(error);
  }
);

// ✅ CRITICAL FIX: Response interceptor with improved error handling
api.interceptors.response.use(
  (response: AxiosResponse) => {
    // Log successful responses in development
    if (process.env.NODE_ENV === 'development') {
      console.log(`✅ ${response.config.method?.toUpperCase()} ${response.config.url} - ${response.status}`);
    }
    return response;
  },
  (error: AxiosError) => {
    // ✅ CRITICAL FIX: Check if this error should be silenced FIRST before any logging
    if (shouldSilenceError(error)) {
      // Don't log anything - this is expected behavior (user already enrolled)
      // Silently reject the promise so the catch block can handle it gracefully
      return Promise.reject(error);
    }

    // CRITICAL FIX: Better error handling to prevent empty object logging
    if (error.response) {
      // Server responded with error status
      const status = error.response.status;
      const url = error.config?.url;
      const errorData = error.response.data as any;
      const backendMessage = errorData?.message || errorData?.error || error.message;
      
      // ✅ ALWAYS attach backend message to error for components to use
      (error as any).backendMessage = backendMessage;
      
      // Handle specific status codes with appropriate logging levels
      switch (status) {
        case 401:
          // Silently handle login failures - no console logging
          if (url?.includes('/api/auth/login')) {
            // Don't log anything - this is expected behavior
          } else {
            console.warn('🔒 Authentication required or token expired');
          }
          break;
        case 403:
          console.warn('🚫 Access forbidden - insufficient permissions');
          if (errorData && Object.keys(errorData).length > 0) {
            logApiError(error, { status, url });
          }
          break;
        case 404:
          console.info('📭 Resource not found:', url);
          // 404s are often expected (empty cart, etc.) - don't log as errors
          break;
        case 500:
          console.error('🔥 Server error - this should be investigated');
          if (errorData && Object.keys(errorData).length > 0) {
            logApiError(error, { status, url });
          }
          break;
        case 400:
          // ✅ FIXED: Only log if we have actual error data
          if (errorData && typeof errorData === 'object' && Object.keys(errorData).length > 0) {
            console.warn(`⚠️ Validation error: ${backendMessage}`);
          }
          break;
        default:
          // For other errors, only log if we have meaningful data
          if (status && url && errorData && Object.keys(errorData).length > 0) {
            console.error(`❌ HTTP ${status} error:`, error.message);
            logApiError(error, { status, url });
          }
      }
    } else if (error.request) {
      // Network error
      console.error('🌐 Network error - no response received:', error.message);
      // Don't call logApiError for network errors as they often have empty data
    } else {
      // Request setup error
      console.error('⚙️ Request configuration error:', error.message);
    }

    // CRITICAL: Only log to console, never call toast here to prevent circular dependencies
    // Toast calls should be handled in the service layer or components

    return Promise.reject(error);
  }
);

// ENHANCED: Helper functions for common API patterns
export const apiHelpers = {
  // Safe API call wrapper with better error handling
  async safeCall<T>(
    apiCall: () => Promise<AxiosResponse<T>>,
    options: {
      fallback?: T;
      silentErrors?: number[]; // Status codes to not log as errors
      context?: string;
    } = {}
  ): Promise<T | null> {
    try {
      const response = await apiCall();
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      const status = axiosError.response?.status;
      
      // Check if this is a "silent" error (like 404 for empty cart)
      if (status && options.silentErrors?.includes(status)) {
        console.info(`Expected ${status} response${options.context ? ` for ${options.context}` : ''}`);
        return options.fallback || null;
      }
      
      // Log unexpected errors (but don't use logApiError to prevent empty objects)
      if (status && axiosError.config?.url) {
        console.error(`API Error in ${options.context || 'unknown context'}:`, {
          status,
          url: axiosError.config.url,
          message: axiosError.message
        });
      }
      return options.fallback || null;
    }
  },

  // Check if error is authentication related
  isAuthError(error: unknown): boolean {
    const axiosError = error as AxiosError;
    return axiosError.response?.status === 401;
  },

  // Check if error is server error
  isServerError(error: unknown): boolean {
    const axiosError = error as AxiosError;
    return axiosError.response?.status === 500;
  },

  // Check if error is not found
  isNotFoundError(error: unknown): boolean {
    const axiosError = error as AxiosError;
    return axiosError.response?.status === 404;
  },

  // ✅ NEW: Check if error is "already enrolled" validation
  isAlreadyEnrolledError(error: unknown): boolean {
    const axiosError = error as AxiosError;
    const status = axiosError.response?.status;
    const errorData = axiosError.response?.data as any;
    const errorMessage = errorData?.message || '';

    return (
      status === 400 &&
      (errorMessage === 'ALREADY_ENROLLED' ||
        errorMessage.includes('already has this gym program') ||
        errorMessage.includes('already enrolled'))
    );
  },

 // Extract error message from API response
getErrorMessage(error: unknown, fallback = 'An unexpected error occurred'): string {
  const axiosError = error as AxiosError;
  
  // Try to get message from response data (handles ErrorDetails structure)
  if (axiosError.response?.data) {
    const data = axiosError.response.data as any;
    
    // Check for ErrorDetails structure (from GlobalExceptionHandler)
    if (data.message) return data.message;
    
    // Check for validation errors map
    if (typeof data === 'object' && !Array.isArray(data)) {
      // For validation errors, return first error message
      const firstError = Object.values(data)[0];
      if (typeof firstError === 'string') return firstError;
    }
    
    // Check for direct error field
    if (data.error) return data.error;
    
    // If data is a string, return it
    if (typeof data === 'string') return data;
  }
  
  // Fallback to axios error message
  if (axiosError.message) return axiosError.message;
  
  return fallback;
}
};

export default api;