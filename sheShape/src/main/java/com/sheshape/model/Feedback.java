package com.sheshape.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "feedbacks")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Feedback {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "program_id")
    private GymProgram program;
    
    @Column(name = "is_transformed")
    private Boolean isTransformed = false;
    
    @Column(name = "rating")
    private Integer rating;
    
    @Column(columnDefinition = "TEXT")
    private String story;
    
    @Column(name = "before_image_url")
    private String beforeImageUrl;
    
    @Column(name = "before_image_key")
    private String beforeImageKey;
    
    @Column(name = "after_image_url")
    private String afterImageUrl;
    
    @Column(name = "after_image_key")
    private String afterImageKey;
    
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}