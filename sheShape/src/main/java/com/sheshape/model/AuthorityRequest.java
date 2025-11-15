package com.sheshape.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;

import java.time.LocalDateTime;

@Entity
@Table(name = "authority_requests")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuthorityRequest {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RequestedRole requestedRole;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RequestStatus status = RequestStatus.PENDING;
    
    // Common fields
    @Column(columnDefinition = "TEXT")
    private String experience;
    
    @Column
    private String certificateUrl;
    
    // Trainer specific fields
    @Column
    private String fitnessImageUrl;
    
    @Column
    private String workoutVideoUrl;
    
    // Nutritionist specific fields
    @Column(columnDefinition = "TEXT")
    private String workLinks;
    
    @Column
    private String adminComment;
    
    @CreatedDate
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
    
    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;
    
    @Column(name = "reviewed_by")
    private Long reviewedBy;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
    
    public enum RequestedRole {
        TRAINER,
        NUTRITIONIST
    }
    
    public enum RequestStatus {
        PENDING,
        APPROVED,
        REJECTED
    }
}