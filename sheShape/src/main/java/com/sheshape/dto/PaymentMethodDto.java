package com.sheshape.dto;

import com.sheshape.model.PaymentMethod;
import com.sheshape.model.PaymentMethodType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentMethodDto {
    private Long id;
    private String name;
    private String accountNumber;
    private String logoUrl;
    private PaymentMethodType type;
    private Boolean isActive;
    private String instructions;
    private Long ownerId;
    private String ownerName;
    private LocalDateTime createdAt;

    public PaymentMethodDto(PaymentMethod paymentMethod) {
        this.id = paymentMethod.getId();
        this.name = paymentMethod.getName();
        this.accountNumber = paymentMethod.getAccountNumber();
   
        this.logoUrl = convertToFullUrl(paymentMethod.getLogoUrl());
        this.type = paymentMethod.getType();
        this.isActive = paymentMethod.getIsActive();
        this.instructions = paymentMethod.getInstructions();
        this.ownerId = paymentMethod.getOwner().getId();
        this.ownerName = paymentMethod.getOwner().getUsername();
        this.createdAt = paymentMethod.getCreatedAt();
    }
    
    private String convertToFullUrl(String fileKey) {
        if (fileKey == null || fileKey.isEmpty()) {
            return null;
        }
    
        if (fileKey.startsWith("http://") || fileKey.startsWith("https://")) {
            return fileKey;
        }

        return "https://sheshape-gym.s3.eu-north-1.amazonaws.com/" + fileKey;
    }
}