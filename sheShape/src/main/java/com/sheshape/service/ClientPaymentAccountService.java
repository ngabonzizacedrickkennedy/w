package com.sheshape.service;

import com.sheshape.dto.ClientPaymentAccountDto;

import java.util.List;

public interface ClientPaymentAccountService {
    ClientPaymentAccountDto addAccount(ClientPaymentAccountDto dto);
    ClientPaymentAccountDto updateAccount(Long id, ClientPaymentAccountDto dto);
    void deleteAccount(Long id);
    List<ClientPaymentAccountDto> getMyAccounts();
    ClientPaymentAccountDto setDefaultAccount(Long id);
}