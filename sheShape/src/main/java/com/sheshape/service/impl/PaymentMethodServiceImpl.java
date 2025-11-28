package com.sheshape.service.impl;

import com.sheshape.dto.PaymentMethodDto;
import com.sheshape.exception.BadRequestException;
import com.sheshape.exception.ResourceNotFoundException;
import com.sheshape.model.PaymentMethod;
import com.sheshape.model.User;
import com.sheshape.repository.PaymentMethodRepository;
import com.sheshape.repository.UserRepository;
import com.sheshape.repository.order.OrderRepository;
import com.sheshape.service.FileStorageService;
import com.sheshape.service.PaymentMethodService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class PaymentMethodServiceImpl implements PaymentMethodService {

    private final PaymentMethodRepository paymentMethodRepository;
    private final UserRepository userRepository;
    private final FileStorageService fileStorageService;
    private final OrderRepository orderRepository;

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @Override
    public PaymentMethodDto createPaymentMethod(PaymentMethodDto dto, MultipartFile logo) {
        User currentUser = getCurrentUser();
        
        // Only TRAINER, NUTRITIONIST, ADMIN can create payment methods
        if (!List.of(User.Role.TRAINER, User.Role.NUTRITIONIST, User.Role.ADMIN).contains(currentUser.getRole())) {
            throw new BadRequestException("Only trainers, nutritionists, and admins can create payment methods");
        }

        PaymentMethod paymentMethod = PaymentMethod.builder()
                .owner(currentUser)
                .name(dto.getName())
                .accountNumber(dto.getAccountNumber())
                .type(dto.getType())
                .isActive(true)
                .instructions(dto.getInstructions())
                .build();

        if (logo != null && !logo.isEmpty()) {
            String logoUrl = fileStorageService.uploadFile(logo, "payment-logos");
            paymentMethod.setLogoUrl(logoUrl);
        }

        PaymentMethod saved = paymentMethodRepository.save(paymentMethod);
        log.info("Payment method created: {} by user: {}", saved.getName(), currentUser.getEmail());
        
        return new PaymentMethodDto(saved);
    }

    @Override
    public PaymentMethodDto updatePaymentMethod(Long id, PaymentMethodDto dto, MultipartFile logo) {
        PaymentMethod paymentMethod = paymentMethodRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment method not found"));

        User currentUser = getCurrentUser();
        if (!paymentMethod.getOwner().getId().equals(currentUser.getId())) {
            throw new BadRequestException("You can only update your own payment methods");
        }

        paymentMethod.setName(dto.getName());
        paymentMethod.setAccountNumber(dto.getAccountNumber());
        paymentMethod.setType(dto.getType());
        paymentMethod.setInstructions(dto.getInstructions());

        if (logo != null && !logo.isEmpty()) {
            // Delete old logo
            if (paymentMethod.getLogoUrl() != null) {
                fileStorageService.deleteFile(paymentMethod.getLogoUrl());
            }
            String logoUrl = fileStorageService.uploadFile(logo, "payment-logos");
            paymentMethod.setLogoUrl(logoUrl);
        }

        PaymentMethod updated = paymentMethodRepository.save(paymentMethod);
        return new PaymentMethodDto(updated);
    }

   @Override
@Transactional
public void deletePaymentMethod(Long id) {
    PaymentMethod paymentMethod = paymentMethodRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Payment method not found"));

    User currentUser = getCurrentUser();
    if (!paymentMethod.getOwner().getId().equals(currentUser.getId())) {
        throw new BadRequestException("You can only delete your own payment methods");
    }

    // Set paymentMethodUsed to null in all orders that reference this payment method
    orderRepository.clearPaymentMethodUsed(id);

    // Delete logo from S3
    if (paymentMethod.getLogoUrl() != null) {
        fileStorageService.deleteFile(paymentMethod.getLogoUrl());
    }

    paymentMethodRepository.delete(paymentMethod);
    log.info("Payment method deleted: {}", paymentMethod.getName());
}

    @Override
    @Transactional(readOnly = true)
    public PaymentMethodDto getById(Long id) {
        PaymentMethod paymentMethod = paymentMethodRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment method not found"));
        return new PaymentMethodDto(paymentMethod);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PaymentMethodDto> getMyPaymentMethods() {
        User currentUser = getCurrentUser();
        return paymentMethodRepository.findByOwnerIdOrderByCreatedAtDesc(currentUser.getId())
                .stream()
                .map(PaymentMethodDto::new)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<PaymentMethodDto> getPaymentMethodsByOwner(Long ownerId) {
        return paymentMethodRepository.findByOwnerIdAndIsActiveTrue(ownerId)
                .stream()
                .map(PaymentMethodDto::new)
                .collect(Collectors.toList());
    }

    @Override
    public PaymentMethodDto toggleActive(Long id) {
        PaymentMethod paymentMethod = paymentMethodRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment method not found"));

        User currentUser = getCurrentUser();
        if (!paymentMethod.getOwner().getId().equals(currentUser.getId())) {
            throw new BadRequestException("You can only toggle your own payment methods");
        }

        paymentMethod.setIsActive(!paymentMethod.getIsActive());
        PaymentMethod updated = paymentMethodRepository.save(paymentMethod);
        
        return new PaymentMethodDto(updated);
    }
}