package com.sheshape.repository;

import com.sheshape.model.TwoFactorAuth;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TwoFactorAuthRepository extends JpaRepository<TwoFactorAuth, Long> {
    Optional<TwoFactorAuth> findByUserIdAndCodeAndIsUsedFalseAndExpiresAtAfter(
        Long userId, String code, LocalDateTime now);
    List<TwoFactorAuth> findByUserIdAndIsUsedFalse(Long userId);
}