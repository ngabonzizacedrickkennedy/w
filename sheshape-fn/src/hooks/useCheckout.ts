// src/hooks/useCheckout.ts - COMPLETE FIX
import { useState, useCallback } from 'react';
import { orderService, CheckoutRequest, Order } from '@/services/orderService';
import { cartService } from '@/services/cartService';
import { useEnhancedCart } from '@/context/EnhancedCartContext';
import { toast } from 'react-toastify';

interface UseCheckoutReturn {
  isLoading: boolean;
  error: string | null;
  checkout: (checkoutRequest: CheckoutRequest) => Promise<Order | null>;
  clearError: () => void;
}

export function useCheckout(): UseCheckoutReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { refreshCart } = useEnhancedCart();

  const checkout = useCallback(async (checkoutRequest: CheckoutRequest): Promise<Order | null> => {
    setIsLoading(true);
    setError(null);

    try {
      console.log('Starting checkout process...');
      
      // Validate cart first
      const cartValidation = await cartService.validateCart();
      if (!cartValidation.valid) {
        throw new Error('Cart contains invalid items. Please review your cart.');
      }

      // Process checkout
      console.log('Processing checkout...');
      const order = await orderService.checkout(checkoutRequest);
      console.log('Order created successfully:', order.orderNumber);
      
      // CRITICAL FIX: Force cart refresh after successful checkout
      // The backend clears the cart, so we MUST sync the frontend state
      console.log('Refreshing cart after checkout...');
      
      // Add a small delay to ensure backend transaction is complete
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Now refresh the cart - this will show empty cart
      await refreshCart();
      
      console.log('Cart refreshed successfully - should now be empty');
      
      toast.success(`Order placed successfully! Order #${order.orderNumber}`);
      return order;

    } catch (err: any) {
      console.error('Checkout failed:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to place order';
      setError(errorMessage);
      toast.error(errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [refreshCart]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    isLoading,
    error,
    checkout,
    clearError,
  };
}