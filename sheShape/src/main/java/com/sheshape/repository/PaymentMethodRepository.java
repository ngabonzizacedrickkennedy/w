package com.sheshape.repository;

import com.sheshape.model.PaymentMethod;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PaymentMethodRepository extends JpaRepository<PaymentMethod, Long> {
    List<PaymentMethod> findByOwnerIdAndIsActiveTrue(Long ownerId);
    List<PaymentMethod> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);
}