package com.sheshape.dto.order;

import com.sheshape.model.order.CartItem;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class CartItemDto {

    private Long id;
    
    @NotNull(message = "Product ID is required")
    private Long productId;
    
    private String productName;
    private String productImage;
    private String productSku;
    private Integer maxQuantity;
    private Long selectedImageId;
    private String selectedColor;

    @NotNull(message = "Quantity is required")
    @Min(value = 1, message = "Quantity must be at least 1")
    private Integer quantity;

    private BigDecimal unitPrice;
    private BigDecimal totalPrice;
    private boolean isAvailable;
    private LocalDateTime addedAt;
    private LocalDateTime updatedAt;

    public CartItemDto(CartItem cartItem) {
        this.id = cartItem.getId();
        this.productId = cartItem.getProduct().getId();
        this.productName = cartItem.getProduct().getName();
        this.selectedImageId = cartItem.getSelectedImageId();
        this.selectedColor = cartItem.getSelectedColor();
        
        // ✅ USE SELECTED IMAGE (color variant), NOT MAIN IMAGE
        if (cartItem.getSelectedImageId() != null) {
            this.productImage = cartItem.getProduct().getImages().stream()
                    .filter(img -> img.getId().equals(cartItem.getSelectedImageId()))
                    .findFirst()
                    .map(img -> img.getImageUrl())
                    .orElse(cartItem.getProduct().getImages().isEmpty() ? null : 
                            cartItem.getProduct().getImages().get(0).getImageUrl());
        } else {
            // Fallback to main image if no specific image selected
            this.productImage = cartItem.getProduct().getImages().stream()
                    .filter(img -> img.isMain())
                    .findFirst()
                    .map(img -> img.getImageUrl())
                    .orElse(cartItem.getProduct().getImages().isEmpty() ? null : 
                            cartItem.getProduct().getImages().get(0).getImageUrl());
        }
        
        this.productSku = "PRD-" + cartItem.getProduct().getId();
        this.maxQuantity = cartItem.getProduct().getInventoryCount();
        this.quantity = cartItem.getQuantity();
        this.unitPrice = cartItem.getUnitPrice();
        this.totalPrice = cartItem.getTotalPrice();
        this.isAvailable = cartItem.isAvailable();
        this.addedAt = cartItem.getAddedAt();
        this.updatedAt = cartItem.getUpdatedAt();
    }
}