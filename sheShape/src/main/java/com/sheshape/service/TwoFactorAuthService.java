package com.sheshape.service;

public interface TwoFactorAuthService {
    void sendVerificationCode(String email);
    boolean verifyCode(String email, String code);
    void invalidateUserCodes(Long userId);
}