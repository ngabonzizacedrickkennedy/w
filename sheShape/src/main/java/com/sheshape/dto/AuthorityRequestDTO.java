package com.sheshape.dto;

import com.sheshape.model.AuthorityRequest;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuthorityRequestDTO {
    private Long id;
    private Long userId;
    private String username;
    private String email;
    private String requestedRole;
    private String status;
    private String experience;
    private String certificateUrl;
    private String fitnessImageUrl;
    private String workoutVideoUrl;
    private String workLinks;
    private String adminComment;
    private LocalDateTime createdAt;
    private LocalDateTime reviewedAt;
    
    public AuthorityRequestDTO(AuthorityRequest request) {
        this.id = request.getId();
        this.userId = request.getUser().getId();
        this.username = request.getUser().getUsername();
        this.email = request.getUser().getEmail();
        this.requestedRole = request.getRequestedRole().name();
        this.status = request.getStatus().name();
        this.experience = request.getExperience();
        this.certificateUrl = request.getCertificateUrl();
        this.fitnessImageUrl = request.getFitnessImageUrl();
        this.workoutVideoUrl = request.getWorkoutVideoUrl();
        this.workLinks = request.getWorkLinks();
        this.adminComment = request.getAdminComment();
        this.createdAt = request.getCreatedAt();
        this.reviewedAt = request.getReviewedAt();
    }
}