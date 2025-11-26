package com.sheshape.dto;

import com.sheshape.model.ClientPaymentAccount;
import com.sheshape.model.PaymentMethod;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ClientPaymentAccountDto {
    private Long id;
    private PaymentMethod.PaymentMethodType type;
    private String accountNumber;
    private String accountName;
    private Boolean isDefault;

    public ClientPaymentAccountDto(ClientPaymentAccount account) {
        this.id = account.getId();
        this.type = account.getType();
        this.accountNumber = maskAccountNumber(account.getAccountNumber());
        this.accountName = account.getAccountName();
        this.isDefault = account.getIsDefault();
    }

    private String maskAccountNumber(String accountNumber) {
        if (accountNumber == null || accountNumber.length() < 4) {
            return "****";
        }
        return "****" + accountNumber.substring(accountNumber.length() - 4);
    }
}