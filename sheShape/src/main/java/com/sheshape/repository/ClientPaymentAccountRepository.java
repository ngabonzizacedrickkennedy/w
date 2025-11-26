package com.sheshape.repository;

import com.sheshape.model.ClientPaymentAccount;
import com.sheshape.model.PaymentMethod;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClientPaymentAccountRepository extends JpaRepository<ClientPaymentAccount, Long> {
    List<ClientPaymentAccount> findByUserIdOrderByIsDefaultDescCreatedAtDesc(Long userId);
    Optional<ClientPaymentAccount> findByUserIdAndIsDefaultTrue(Long userId);
    List<ClientPaymentAccount> findByUserIdAndType(Long userId, PaymentMethod.PaymentMethodType type);
}