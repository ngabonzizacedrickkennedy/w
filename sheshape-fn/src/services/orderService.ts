// src/services/orderService.ts - COMPLETE FIX
import { api } from '@/lib/api';

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
}

export interface CheckoutRequest {
  paymentMethod: 'CREDIT_CARD' | 'DEBIT_CARD' | 'PAYPAL' | 'DIGITAL_WALLET' | 'CASH_ON_DELIVERY';
  shippingAddress: Address;
  billingAddress?: Address;
  notes?: string;
  paymentDetails?: {
    cardNumber?: string;
    cardHolderName?: string;
    expiryMonth?: number;
    expiryYear?: number;
    cvv?: string;
    paypalEmail?: string;
    walletType?: string;
  };
}

// NEW: Unified checkout request for new payment system
export interface UnifiedCheckoutRequest {
  checkoutType: 'PRODUCT' | 'PROGRAM' | 'NUTRITION' | 'SUBSCRIPTION';
  paymentMethodId: number;
  paymentAccountNumber?: string;
  paymentReference?: string;
  shippingAddress?: Address;
  billingAddress?: Address;
  customerNotes?: string;
  programId?: number;
  nutritionPlanId?: number;
}

// ✅ FIXED OrderItem interface - matches backend OrderItemDto exactly
export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  productDescription?: string;
  productCategory?: string;
  productImageUrl?: string;
  quantity: number;
  price: number;
  discountPrice?: number;
  totalPrice: number;
}

// ✅ FIXED Order interface - matches backend OrderDto exactly
export interface Order {
  id: number;
  orderNumber: string;
  userId: number;
  userEmail?: string;
  status: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED' | 'RETURNED';
  paymentStatus: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  paymentMethod: string;
  items: OrderItem[];
  subtotal: number;
  totalAmount: number;
  taxAmount: number;
  shippingAmount: number;
  discountAmount: number;
  shippingAddress: string;
  billingAddress: string;
  customerNotes?: string;
  trackingNumber?: string;
  estimatedDeliveryDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderPage {
  content: Order[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}


class OrderService {
  // Checkout - Create order from cart (OLD SYSTEM - for backward compatibility)
  async checkout(checkoutRequest: CheckoutRequest): Promise<Order> {
    const response = await api.post('/api/orders/checkout', checkoutRequest);
    return response.data;
  }

  // NEW: Unified checkout for new payment system
  async unifiedCheckout(request: UnifiedCheckoutRequest): Promise<Order> {
    const response = await api.post('/api/orders/unified-checkout', request);
    return response.data;
  }

  // Get current user's orders
  async getMyOrders(
    page: number = 0,
    size: number = 10,
    sortBy: string = 'createdAt',
    direction: 'asc' | 'desc' = 'desc'
  ): Promise<OrderPage> {
    const response = await api.get('/api/orders/my-orders', {
      params: { page, size, sortBy, direction }
    });
    return response.data;
  }

  // Get order by ID
  async getOrderById(orderId: number): Promise<Order> {
    const response = await api.get(`/api/orders/${orderId}`);
    return response.data;
  }

  // Cancel order
  async cancelOrder(orderId: number, reason?: string): Promise<{ message: string }> {
    const response = await api.put(`/api/orders/${orderId}/cancel`, { reason });
    return response.data;
  }

  // Track order
  async trackOrder(orderNumber: string): Promise<Order> {
    const response = await api.get(`/api/orders/number/${orderNumber}`);
    return response.data;
  }
}

export const orderService = new OrderService();