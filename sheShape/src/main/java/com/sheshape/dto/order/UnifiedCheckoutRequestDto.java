package com.sheshape.dto.order;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UnifiedCheckoutRequestDto {

    @NotNull(message = "Checkout type is required")
    private CheckoutType checkoutType;

    // For PRODUCT orders
    private AddressDto shippingAddress;
    private AddressDto billingAddress;

    // Payment details
    @NotNull(message = "Payment method ID is required")
    private Long paymentMethodId; // ID of PaymentMethod to pay to

    private Long clientPaymentAccountId; // Optional: Client's saved account

    @NotNull(message = "Payment account number is required")
    private String paymentAccountNumber; // The account number client is paying from

    private String paymentReference; // Optional transaction reference

    // For specific checkout types
    private Long programId; // For PROGRAM enrollment
    private Long nutritionPlanId; // For NUTRITION plan
    private String subscriptionType; // For SUBSCRIPTION (MONTHLY/ANNUAL)

    private String customerNotes;

    public enum CheckoutType {
        PRODUCT,        // Product purchase with shipping
        PROGRAM,        // Gym program enrollment
        NUTRITION,      // Nutrition plan purchase
        SUBSCRIPTION    // MAX subscription
    }
}