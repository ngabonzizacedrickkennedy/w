package com.sheshape.controller;

import com.sheshape.dto.ClientPaymentAccountDto;
import com.sheshape.service.ClientPaymentAccountService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/client-payment-accounts")
@RequiredArgsConstructor
public class ClientPaymentAccountController {

    private final ClientPaymentAccountService accountService;

    @PostMapping
    public ResponseEntity<ClientPaymentAccountDto> addAccount(@Valid @RequestBody ClientPaymentAccountDto dto) {
        ClientPaymentAccountDto created = accountService.addAccount(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ClientPaymentAccountDto> updateAccount(
            @PathVariable Long id,
            @Valid @RequestBody ClientPaymentAccountDto dto) {
        
        ClientPaymentAccountDto updated = accountService.updateAccount(id, dto);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAccount(@PathVariable Long id) {
        accountService.deleteAccount(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/my-accounts")
    public ResponseEntity<List<ClientPaymentAccountDto>> getMyAccounts() {
        return ResponseEntity.ok(accountService.getMyAccounts());
    }

    @PutMapping("/{id}/set-default")
    public ResponseEntity<ClientPaymentAccountDto> setDefaultAccount(@PathVariable Long id) {
        return ResponseEntity.ok(accountService.setDefaultAccount(id));
    }
}