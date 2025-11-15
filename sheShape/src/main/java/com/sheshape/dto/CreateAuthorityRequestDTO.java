package com.sheshape.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateAuthorityRequestDTO {
    
    @NotNull(message = "Requested role is required")
    private String requestedRole; // TRAINER or NUTRITIONIST
    
    @NotBlank(message = "Experience is required")
    private String experience;
    
    private String certificateUrl;
    
    // Trainer specific
    private String fitnessImageUrl;
    private String workoutVideoUrl;
    
    // Nutritionist specific
    private String workLinks;
}