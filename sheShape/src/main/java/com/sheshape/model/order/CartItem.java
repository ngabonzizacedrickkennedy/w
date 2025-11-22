package com.sheshape.model.order;

import com.sheshape.model.Product;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "cart_items")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CartItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cart_id", nullable = false)
    @ToString.Exclude
    private Cart cart;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    @ToString.Exclude
    private Product product;

    @Column(nullable = false)
    private Integer quantity;

    @CreatedDate
    @Column(name = "added_at", updatable = false)
    private LocalDateTime addedAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    @Column(name = "selected_image_id")
    private Long selectedImageId;

    @Column(name = "selected_color")
    private String selectedColor;

    @PrePersist
    protected void onCreate() {
        addedAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // Helper methods
    public BigDecimal getUnitPrice() {
        return product.getDiscountPrice() != null ? product.getDiscountPrice() : product.getPrice();
    }

    public BigDecimal getTotalPrice() {
        return getUnitPrice().multiply(BigDecimal.valueOf(quantity));
    }

    // ✅ FIXED: Check both that product is active AND has enough inventory
    public boolean isAvailable() {
        // Handle null safety
        if (product == null || product.getIsActive() == null) {
            return false;
        }
        
        // Check if product is active AND has enough inventory for the requested quantity
        return Boolean.TRUE.equals(product.getIsActive()) && 
               product.getInventoryCount() != null && 
               product.getInventoryCount() >= quantity;
    }
}