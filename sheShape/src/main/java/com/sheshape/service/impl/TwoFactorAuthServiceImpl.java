package com.sheshape.service.impl;

import com.sheshape.exception.BadRequestException;
import com.sheshape.exception.ResourceNotFoundException;
import com.sheshape.model.TwoFactorAuth;
import com.sheshape.model.User;
import com.sheshape.repository.TwoFactorAuthRepository;
import com.sheshape.repository.UserRepository;
import com.sheshape.service.TwoFactorAuthService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Random;

@Service
@RequiredArgsConstructor
@Slf4j
public class TwoFactorAuthServiceImpl implements TwoFactorAuthService {

    private final UserRepository userRepository;
    private final TwoFactorAuthRepository twoFactorAuthRepository;
    private final JavaMailSender mailSender;
    
    @Override
    @Transactional
    public void sendVerificationCode(String email) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        // Invalidate old codes
        invalidateUserCodes(user.getId());
        
        // Generate 6-digit code
        String code = String.format("%06d", new Random().nextInt(999999));
        
        // Save to database
        TwoFactorAuth twoFactorAuth = new TwoFactorAuth();
        twoFactorAuth.setUser(user);
        twoFactorAuth.setCode(code);
        twoFactorAuth.setExpiresAt(LocalDateTime.now().plusMinutes(10));
        twoFactorAuth.setIsUsed(false);
        twoFactorAuthRepository.save(twoFactorAuth);
        
        // Send email
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(email);
            message.setSubject("SheShape - Your Verification Code");
            message.setText("Your verification code is: " + code + "\n\nThis code will expire in 10 minutes.");
            mailSender.send(message);
            
            log.info("Verification code sent to {}", email);
        } catch (Exception e) {
            log.error("Failed to send verification email", e);
            throw new BadRequestException("Failed to send verification code");
        }
    }
    
    @Override
    @Transactional
    public boolean verifyCode(String email, String code) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        TwoFactorAuth twoFactorAuth = twoFactorAuthRepository
            .findByUserIdAndCodeAndIsUsedFalseAndExpiresAtAfter(
                user.getId(), code, LocalDateTime.now())
            .orElse(null);
        
        if (twoFactorAuth == null) {
            return false;
        }
        
        // Mark as used
        twoFactorAuth.setIsUsed(true);
        twoFactorAuthRepository.save(twoFactorAuth);
        
        // Update user
        user.setTwoFactorVerified(true);
        userRepository.save(user);
        
        return true;
    }
    
    @Override
    @Transactional
    public void invalidateUserCodes(Long userId) {
        twoFactorAuthRepository.findByUserIdAndIsUsedFalse(userId)
            .forEach(code -> {
                code.setIsUsed(true);
                twoFactorAuthRepository.save(code);
            });
    }
}