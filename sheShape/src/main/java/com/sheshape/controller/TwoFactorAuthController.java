package com.sheshape.controller;

import com.sheshape.dto.TwoFactorDTO;
import com.sheshape.dto.UserDto;
import com.sheshape.dto.response.ApiResponse;
import com.sheshape.exception.ResourceNotFoundException;
import com.sheshape.model.User;
import com.sheshape.repository.UserRepository;
import com.sheshape.security.JwtUtil;
import com.sheshape.service.TwoFactorAuthService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;

@RestController
@RequestMapping("/api/auth/2fa")
@RequiredArgsConstructor
@Slf4j
public class TwoFactorAuthController {

    private final TwoFactorAuthService twoFactorAuthService;
    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;
    
    @PostMapping("/send")
    @Operation(summary = "Send 2FA verification code")
    public ResponseEntity<ApiResponse<String>> sendCode(@Valid @RequestBody TwoFactorDTO.SendCodeRequest request) {
        try {
            twoFactorAuthService.sendVerificationCode(request.getEmail());
            return ResponseEntity.ok(ApiResponse.<String>builder()
                .success(true)
                .message("Verification code sent to your email")
                .data("Code sent successfully")
                .build());
        } catch (Exception e) {
            log.error("Failed to send 2FA code", e);
            return ResponseEntity.badRequest().body(ApiResponse.<String>builder()
                .success(false)
                .message(e.getMessage())
                .data(null)
                .build());
        }
    }
    
    @PostMapping("/verify")
    @Operation(summary = "Verify 2FA code")
    public ResponseEntity<ApiResponse<TwoFactorDTO.VerifyCodeResponse>> verifyCode(
            @Valid @RequestBody TwoFactorDTO.VerifyCodeRequest request) {
        try {
            boolean verified = twoFactorAuthService.verifyCode(request.getEmail(), request.getCode());
            
            if (!verified) {
                TwoFactorDTO.VerifyCodeResponse response = new TwoFactorDTO.VerifyCodeResponse(
                    false,
                    null,
                    null,
                    "Invalid or expired code"
                );
                
                return ResponseEntity.ok(ApiResponse.<TwoFactorDTO.VerifyCodeResponse>builder()
                    .success(false)
                    .message(response.getMessage())
                    .data(response)
                    .build());
            }
            
            // Fetch user data
            User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
            
            // Generate JWT token - handle null role
            String roleAuthority = user.getRole() != null 
                ? "ROLE_" + user.getRole().name() 
                : "ROLE_PENDING";
                
            UserDetails userDetails = new org.springframework.security.core.userdetails.User(
                user.getEmail(),
                user.getPassword(),
                Collections.singletonList(new SimpleGrantedAuthority(roleAuthority))
            );
            
            String jwt = jwtUtil.generateToken(userDetails);
            
            UserDto userDto = new UserDto(user);
            
            TwoFactorDTO.VerifyCodeResponse response = new TwoFactorDTO.VerifyCodeResponse(
                true,
                jwt,
                userDto,
                "Verification successful"
            );
            
            return ResponseEntity.ok(ApiResponse.<TwoFactorDTO.VerifyCodeResponse>builder()
                .success(true)
                .message(response.getMessage())
                .data(response)
                .build());
        } catch (Exception e) {
            log.error("2FA verification failed", e);
            return ResponseEntity.badRequest().body(ApiResponse.<TwoFactorDTO.VerifyCodeResponse>builder()
                .success(false)
                .message(e.getMessage())
                .data(null)
                .build());
        }
    }
}