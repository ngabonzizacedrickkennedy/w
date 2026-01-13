package com.sheshape.service.order;

import com.sheshape.dto.order.CartDto;
import com.sheshape.dto.order.AddToCartRequestDto;

public interface CartService {

   
    CartDto getUserCart(Long userId);

   
    CartDto addToCart(Long userId, AddToCartRequestDto request);

    
    CartDto updateCartItemQuantity(Long userId, Long productId, Integer quantity);

   
    CartDto removeFromCart(Long userId, Long productId);

   
    void clearCart(Long userId);

 
    Integer getCartItemsCount(Long userId);

   
    boolean validateCart(Long userId);
}