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

  
    private AddressDto shippingAddress;
    private AddressDto billingAddress;

    
    @NotNull(message = "Payment method ID is required")
    private Long paymentMethodId;

    private Long clientPaymentAccountId; 

    @NotNull(message = "Payment account number is required")
    private String paymentAccountNumber; 

    private String paymentReference; 

  
    private Long programId; 
    private Long nutritionPlanId; 
    private String subscriptionType; 

    private String customerNotes;

    public enum CheckoutType {
        PRODUCT,       
        PROGRAM,       
        NUTRITION,     
        SUBSCRIPTION   
    }
}