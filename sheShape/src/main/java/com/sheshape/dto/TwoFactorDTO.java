package com.sheshape.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

public class TwoFactorDTO {

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class SendCodeRequest {
        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        private String email;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class VerifyCodeRequest {
        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        private String email;

        @NotBlank(message = "Code is required")
        private String code;
    }

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class VerifyCodeResponse {
        private Boolean verified;
        private String token;
        private UserDto user;
        private String message;
    }
}