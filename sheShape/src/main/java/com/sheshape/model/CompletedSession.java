package com.sheshape.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "completed_sessions", 
       uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "session_id"}))
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CompletedSession {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    @ManyToOne
    @JoinColumn(name = "session_id", nullable = false)
    private GymSession session;
    
    @Column(name = "completed_at", nullable = false)
    private LocalDateTime completedAt;
    
    @PrePersist
    protected void onCreate() {
        this.completedAt = LocalDateTime.now();
    }
}