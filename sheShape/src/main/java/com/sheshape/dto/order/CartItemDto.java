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
    
    // Product display fields (extracted from Product entity)
    private String productName;
    private String productImage;      // Main product image URL
    private String productSku;        // SKU not available in Product entity, set to null or use productId
    private Integer maxQuantity;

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
        
        // Extract product details
        this.productName = cartItem.getProduct().getName();
        
        // Get main image URL from product images
        this.productImage = cartItem.getProduct().getImages().stream()
                .filter(img -> img.isMain())
                .findFirst()
                .map(img -> img.getImageUrl())
                .orElse(
                    // If no main image, get first image
                    cartItem.getProduct().getImages().isEmpty() ? null : 
                    cartItem.getProduct().getImages().get(0).getImageUrl()
                );
        
        // Product doesn't have SKU field, so use product ID as SKU or set to null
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