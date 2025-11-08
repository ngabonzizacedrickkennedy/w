package com.sheshape.dto.order;

import com.sheshape.model.order.Cart;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class CartDto {

    private Long id;
    private Long userId;
    private String sessionId;
    private List<CartItemDto> items = new ArrayList<>();
    
    // Match frontend TypeScript interface exactly
    private BigDecimal totalPrice;      // Total after tax + shipping
    private BigDecimal subtotal;        // Sum of all items before tax/shipping
    private BigDecimal taxAmount;       // Tax amount (18% VAT for Rwanda)
    private BigDecimal shippingAmount;  // Shipping cost
    private BigDecimal discountAmount;  // Discount applied
    
    private Integer totalItems;         // Total quantity of items
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public CartDto(Cart cart) {
        this.id = cart.getId();
        this.userId = cart.getUser() != null ? cart.getUser().getId() : null;
        this.sessionId = cart.getSessionId();
        this.totalItems = cart.getTotalItems();
        this.createdAt = cart.getCreatedAt();
        this.updatedAt = cart.getUpdatedAt();

        // Map cart items
        if (cart.getItems() != null) {
            this.items = cart.getItems().stream()
                    .map(CartItemDto::new)
                    .collect(Collectors.toList());
        }

        // Calculate price breakdown
        this.subtotal = cart.getTotalAmount(); // This is the sum of all items
        this.taxAmount = calculateTax(this.subtotal);
        this.shippingAmount = calculateShipping(this.subtotal);
        this.discountAmount = BigDecimal.ZERO; // Add discount logic later if needed
        
        // Total = Subtotal + Tax + Shipping - Discount
        this.totalPrice = this.subtotal
                .add(this.taxAmount)
                .add(this.shippingAmount)
                .subtract(this.discountAmount);
    }

    /**
     * Calculate tax - 18% VAT for Rwanda
     */
    private BigDecimal calculateTax(BigDecimal subtotal) {
        BigDecimal taxRate = new BigDecimal("0.18");
        return subtotal.multiply(taxRate).setScale(2, BigDecimal.ROUND_HALF_UP);
    }

    /**
     * Calculate shipping cost
     * Free shipping over 50,000 RWF, otherwise 5,000 RWF flat rate
     */
    private BigDecimal calculateShipping(BigDecimal subtotal) {
        BigDecimal freeShippingThreshold = new BigDecimal("50000");
        BigDecimal shippingCost = new BigDecimal("5000");
        
        if (subtotal.compareTo(freeShippingThreshold) >= 0) {
            return BigDecimal.ZERO;
        }
        return shippingCost;
    }
}