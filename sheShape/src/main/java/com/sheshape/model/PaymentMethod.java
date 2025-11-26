package com.sheshape.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "payment_methods")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentMethod {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner; // Trainer, Nutritionist, or Admin

    @Column(nullable = false)
    private String name; // e.g., "PayPal", "M-Pesa", "Bank Transfer"

    @Column(nullable = false)
    private String accountNumber; // The account/phone number to receive payment

    @Column
    private String logoUrl; // S3 URL for payment method logo

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PaymentMethodType type;

    @Column(nullable = false)
    private Boolean isActive = true;

    @Column(length = 500)
    private String instructions; // Optional payment instructions

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    public enum PaymentMethodType {
        MOBILE_MONEY,    // MTN Mobile Money, M-Pesa
        BANK_TRANSFER,
        CREDIT_CARD,
        DEBIT_CARD,
        PAYPAL,
        OTHER
    }
}