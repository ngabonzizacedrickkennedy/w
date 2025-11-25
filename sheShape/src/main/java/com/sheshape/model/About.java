package com.sheshape.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "about_settings")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class About {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    // Main Title
    @Column(columnDefinition = "TEXT")
    private String title;
    
    // Hero Section
    @Column(nullable = false)
    private String heroTitle;
    
    @Column(columnDefinition = "TEXT", nullable = false)
    private String heroDescription;
    
    @Column(name = "hero_button_text")
    private String heroButtonText;
    
    @Column(name = "hero_button_link")
    private String heroButtonLink;
    
    @Column(name = "hero_image_url")
    private String heroImageUrl;
    
    @Column(name = "hero_image_key")
    private String heroImageKey;
    
    // Mission & Vision Section
    @Column(columnDefinition = "TEXT")
    private String mission;
    
    @Column(columnDefinition = "TEXT")
    private String vision;
    
    // Our Story Section
    @Column(name = "story_title")
    private String storyTitle;
    
    @Column(columnDefinition = "TEXT")
    private String story;
    
    @Column(columnDefinition = "TEXT")
    private String storyParagraph1;
    
    @Column(columnDefinition = "TEXT")
    private String storyParagraph2;
    
    @Column(columnDefinition = "TEXT")
    private String storyParagraph3;
    
    @Column(name = "story_image_url")
    private String storyImageUrl;
    
    @Column(name = "story_image_key")
    private String storyImageKey;
    
    @Column(name = "story_badge_title")
    private String storyBadgeTitle;
    
    @Column(name = "story_badge_subtitle")
    private String storyBadgeSubtitle;
    
    // Values Section
    @Column(name = "values_title")
    private String valuesTitle;
    
    @Column(name = "values_description")
    private String valuesDescription;
    
    // Team Section
    @Column(name = "team_title")
    private String teamTitle;
    
    @Column(name = "team_section_title")
    private String teamSectionTitle;
    
    @Column(name = "team_description")
    private String teamDescription;
    
    // CTA Section
    @Column(name = "cta_title")
    private String ctaTitle;
    
    @Column(name = "cta_description", columnDefinition = "TEXT")
    private String ctaDescription;
    
    @Column(name = "cta_button1_text")
    private String ctaButton1Text;
    
    @Column(name = "cta_button1_link")
    private String ctaButton1Link;
    
    @Column(name = "cta_button2_text")
    private String ctaButton2Text;
    
    @Column(name = "cta_button2_link")
    private String ctaButton2Link;
    
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}