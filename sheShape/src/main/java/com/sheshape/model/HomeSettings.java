package com.sheshape.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "home_settings")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class HomeSettings {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "hero_image_url")
    private String heroImageUrl;
    
    @Column(name = "hero_image_key")
    private String heroImageKey;
    
    @Column(name = "cta_background_url")
    private String ctaBackgroundUrl;
    
    @Column(name = "cta_background_key")
    private String ctaBackgroundKey;
    
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}