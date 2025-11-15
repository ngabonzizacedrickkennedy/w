package com.sheshape.controller;

import com.sheshape.dto.TwoFactorDTO;
import com.sheshape.dto.response.ApiResponse;
import com.sheshape.service.TwoFactorAuthService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth/2fa")
@RequiredArgsConstructor
@Slf4j
public class TwoFactorAuthController {

    private final TwoFactorAuthService twoFactorAuthService;
    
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
            
            TwoFactorDTO.VerifyCodeResponse response = new TwoFactorDTO.VerifyCodeResponse(
                verified,
                null,
                verified ? "Verification successful" : "Invalid or expired code"
            );
            
            return ResponseEntity.ok(ApiResponse.<TwoFactorDTO.VerifyCodeResponse>builder()
                .success(verified)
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