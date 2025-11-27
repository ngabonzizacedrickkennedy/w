package com.sheshape.service.order;

import com.sheshape.dto.order.CheckoutRequestDto;
import com.sheshape.dto.order.OrderDto;
import com.sheshape.dto.order.PaymentDetailsDto;
import com.sheshape.dto.order.UnifiedCheckoutRequestDto;
import com.sheshape.model.order.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface OrderService {

    OrderDto checkout(Long userId, CheckoutRequestDto checkoutRequest);
    
    // ADD THIS METHOD
    OrderDto unifiedCheckout(Long userId, UnifiedCheckoutRequestDto requestDto);

    OrderDto getOrderById(Long orderId);
    OrderDto getOrderByOrderNumber(String orderNumber);
    Page<OrderDto> getUserOrders(Long userId, Pageable pageable);
    Page<OrderDto> getAllOrders(Pageable pageable);
    OrderDto updateOrderStatus(Long orderId, Order.OrderStatus status);
    OrderDto updatePaymentStatus(Long orderId, Order.PaymentStatus paymentStatus);
    OrderDto cancelOrder(Long orderId, String reason);
    Page<OrderDto> getOrdersByStatus(Order.OrderStatus status, Pageable pageable);
    boolean processPayment(Long orderId, PaymentDetailsDto paymentDetails);
    void sendOrderConfirmationEmail(Long orderId);
    List<OrderDto> getUserRecentOrders(Long userId, int limit);
}