package com.sheshape.service.impl;

import com.sheshape.dto.ClientPaymentAccountDto;
import com.sheshape.exception.BadRequestException;
import com.sheshape.exception.ResourceNotFoundException;
import com.sheshape.model.ClientPaymentAccount;
import com.sheshape.model.User;
import com.sheshape.repository.ClientPaymentAccountRepository;
import com.sheshape.repository.UserRepository;
import com.sheshape.service.ClientPaymentAccountService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class ClientPaymentAccountServiceImpl implements ClientPaymentAccountService {

    private final ClientPaymentAccountRepository accountRepository;
    private final UserRepository userRepository;

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @Override
    public ClientPaymentAccountDto addAccount(ClientPaymentAccountDto dto) {
        User currentUser = getCurrentUser();

        ClientPaymentAccount account = ClientPaymentAccount.builder()
                .user(currentUser)
                .type(dto.getType())
                .accountNumber(dto.getAccountNumber())
                .accountName(dto.getAccountName())
                .isDefault(dto.getIsDefault() != null && dto.getIsDefault())
                .build();

        // If setting as default, unset other defaults
        if (account.getIsDefault()) {
            accountRepository.findByUserIdAndIsDefaultTrue(currentUser.getId())
                    .ifPresent(existing -> {
                        existing.setIsDefault(false);
                        accountRepository.save(existing);
                    });
        }

        ClientPaymentAccount saved = accountRepository.save(account);
        log.info("Payment account added for user: {}", currentUser.getEmail());
        
        return new ClientPaymentAccountDto(saved);
    }

    @Override
    public ClientPaymentAccountDto updateAccount(Long id, ClientPaymentAccountDto dto) {
        ClientPaymentAccount account = accountRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment account not found"));

        User currentUser = getCurrentUser();
        if (!account.getUser().getId().equals(currentUser.getId())) {
            throw new BadRequestException("You can only update your own payment accounts");
        }

        account.setAccountNumber(dto.getAccountNumber());
        account.setAccountName(dto.getAccountName());

        ClientPaymentAccount updated = accountRepository.save(account);
        return new ClientPaymentAccountDto(updated);
    }

    @Override
    public void deleteAccount(Long id) {
        ClientPaymentAccount account = accountRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment account not found"));

        User currentUser = getCurrentUser();
        if (!account.getUser().getId().equals(currentUser.getId())) {
            throw new BadRequestException("You can only delete your own payment accounts");
        }

        accountRepository.delete(account);
        log.info("Payment account deleted for user: {}", currentUser.getEmail());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ClientPaymentAccountDto> getMyAccounts() {
        User currentUser = getCurrentUser();
        return accountRepository.findByUserIdOrderByIsDefaultDescCreatedAtDesc(currentUser.getId())
                .stream()
                .map(ClientPaymentAccountDto::new)
                .collect(Collectors.toList());
    }

    @Override
    public ClientPaymentAccountDto setDefaultAccount(Long id) {
        ClientPaymentAccount account = accountRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment account not found"));

        User currentUser = getCurrentUser();
        if (!account.getUser().getId().equals(currentUser.getId())) {
            throw new BadRequestException("You can only set your own payment accounts as default");
        }

        // Unset all defaults for this user
        accountRepository.findByUserIdAndIsDefaultTrue(currentUser.getId())
                .ifPresent(existing -> {
                    existing.setIsDefault(false);
                    accountRepository.save(existing);
                });

        account.setIsDefault(true);
        ClientPaymentAccount updated = accountRepository.save(account);
        
        return new ClientPaymentAccountDto(updated);
    }
}