package com.sheshape.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "live_sessions")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class LiveSession {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "trainer_id", nullable = false)
    private User trainer;
    
    @Column(nullable = false)
    private String sessionTitle;
    
    @Column(nullable = false)
    private String streamKey;
    
    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private SessionStatus status;
    
    @Column(nullable = false)
    private LocalDateTime startTime;
    
    @Column
    private LocalDateTime endTime;
    
    @Column(nullable = false)
    private Integer viewerCount = 0;
    
    public enum SessionStatus {
        LIVE, ENDED
    }
}