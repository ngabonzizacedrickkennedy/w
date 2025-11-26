package com.sheshape.controller;

import com.sheshape.dto.PaymentMethodDto;
import com.sheshape.service.PaymentMethodService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/payment-methods")
@RequiredArgsConstructor
public class PaymentMethodController {

    private final PaymentMethodService paymentMethodService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('TRAINER', 'NUTRITIONIST', 'ADMIN')")
    public ResponseEntity<PaymentMethodDto> createPaymentMethod(
            @RequestPart("data") PaymentMethodDto dto,
            @RequestPart(value = "logo", required = false) MultipartFile logo) {
        
        PaymentMethodDto created = paymentMethodService.createPaymentMethod(dto, logo);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('TRAINER', 'NUTRITIONIST', 'ADMIN')")
    public ResponseEntity<PaymentMethodDto> updatePaymentMethod(
            @PathVariable Long id,
            @RequestPart("data") PaymentMethodDto dto,
            @RequestPart(value = "logo", required = false) MultipartFile logo) {
        
        PaymentMethodDto updated = paymentMethodService.updatePaymentMethod(id, dto, logo);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('TRAINER', 'NUTRITIONIST', 'ADMIN')")
    public ResponseEntity<Void> deletePaymentMethod(@PathVariable Long id) {
        paymentMethodService.deletePaymentMethod(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}")
    public ResponseEntity<PaymentMethodDto> getPaymentMethod(@PathVariable Long id) {
        return ResponseEntity.ok(paymentMethodService.getById(id));
    }

    @GetMapping("/my-methods")
    @PreAuthorize("hasAnyRole('TRAINER', 'NUTRITIONIST', 'ADMIN')")
    public ResponseEntity<List<PaymentMethodDto>> getMyPaymentMethods() {
        return ResponseEntity.ok(paymentMethodService.getMyPaymentMethods());
    }

    @GetMapping("/owner/{ownerId}")
    public ResponseEntity<List<PaymentMethodDto>> getPaymentMethodsByOwner(@PathVariable Long ownerId) {
        return ResponseEntity.ok(paymentMethodService.getPaymentMethodsByOwner(ownerId));
    }

    @PutMapping("/{id}/toggle-active")
    @PreAuthorize("hasAnyRole('TRAINER', 'NUTRITIONIST', 'ADMIN')")
    public ResponseEntity<PaymentMethodDto> toggleActive(@PathVariable Long id) {
        return ResponseEntity.ok(paymentMethodService.toggleActive(id));
    }
}