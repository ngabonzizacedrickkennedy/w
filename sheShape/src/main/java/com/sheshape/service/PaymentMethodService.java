package com.sheshape.service;

import com.sheshape.dto.PaymentMethodDto;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface PaymentMethodService {
    PaymentMethodDto createPaymentMethod(PaymentMethodDto dto, MultipartFile logo);
    PaymentMethodDto updatePaymentMethod(Long id, PaymentMethodDto dto, MultipartFile logo);
    void deletePaymentMethod(Long id);
    PaymentMethodDto getById(Long id);
    List<PaymentMethodDto> getMyPaymentMethods();
    List<PaymentMethodDto> getPaymentMethodsByOwner(Long ownerId);
    PaymentMethodDto toggleActive(Long id);
}