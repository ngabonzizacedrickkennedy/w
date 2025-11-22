package com.sheshape.dto.order;

import com.sheshape.model.ProductImage;
import com.sheshape.model.order.Cart;
import com.sheshape.model.order.CartItem;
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
    
    private BigDecimal totalPrice;
    private BigDecimal subtotal;
    private BigDecimal taxAmount;
    private BigDecimal shippingAmount;
    private BigDecimal discountAmount;
    
    private Integer totalItems;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public CartDto(Cart cart) {
        this.id = cart.getId();
        this.userId = cart.getUser() != null ? cart.getUser().getId() : null;
        this.sessionId = cart.getSessionId();
        this.totalItems = cart.getTotalItems();
        this.createdAt = cart.getCreatedAt();
        this.updatedAt = cart.getUpdatedAt();

        if (cart.getItems() != null) {
            this.items = cart.getItems().stream()
                    .map(CartItemDto::new)
                    .collect(Collectors.toList());
        }

        this.subtotal = cart.getTotalAmount();
        this.taxAmount = calculateTax(this.subtotal);
        this.shippingAmount = calculateShipping(this.subtotal);
        this.discountAmount = BigDecimal.ZERO;
        
        this.totalPrice = this.subtotal
                .add(this.taxAmount)
                .add(this.shippingAmount)
                .subtract(this.discountAmount);
    }

    private BigDecimal calculateTax(BigDecimal subtotal) {
        BigDecimal taxRate = new BigDecimal("0.18");
        return subtotal.multiply(taxRate).setScale(2, BigDecimal.ROUND_HALF_UP);
    }

    private BigDecimal calculateShipping(BigDecimal subtotal) {
        BigDecimal freeShippingThreshold = new BigDecimal("50000");
        BigDecimal shippingCost = new BigDecimal("5000");
        
        if (subtotal.compareTo(freeShippingThreshold) >= 0) {
            return BigDecimal.ZERO;
        }
        return shippingCost;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class CartItemDto {
        private Long productId;
        private String productName;
        private String productImage;
        private Integer quantity;
        private BigDecimal unitPrice;
        private BigDecimal totalPrice;
        private Long selectedImageId;
        private String selectedColor;

        public CartItemDto(CartItem item) {
            this.productId = item.getProduct().getId();
            this.productName = item.getProduct().getName();
            
            // Use selected image if available, otherwise use main image
            this.productImage = item.getProduct().getImages().stream()
                    .filter(img -> item.getSelectedImageId() != null ? 
                            img.getId().equals(item.getSelectedImageId()) : img.isMain())
                    .findFirst()
                    .map(ProductImage::getImageUrl)
                    .orElse(null);
            
            this.quantity = item.getQuantity();
            this.unitPrice = item.getProduct().getDiscountPrice() != null ?
                    item.getProduct().getDiscountPrice() : item.getProduct().getPrice();
            this.totalPrice = this.unitPrice.multiply(BigDecimal.valueOf(item.getQuantity()));
            this.selectedImageId = item.getSelectedImageId();
            this.selectedColor = item.getSelectedColor();
        }
    }
}