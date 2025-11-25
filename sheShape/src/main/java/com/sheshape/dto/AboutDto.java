package com.sheshape.dto;

import com.sheshape.model.About;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AboutDto {
    private Long id;
    
    // Main Title
    private String title;
    
    // Hero Section
    private String heroTitle;
    private String heroDescription;
    private String heroButtonText;
    private String heroButtonLink;
    private String heroImageUrl;
    private String heroImageKey;
    
    // Mission & Vision Section
    private String mission;
    private String vision;
    
    // Story Section
    private String storyTitle;
    private String story;
    private String storyParagraph1;
    private String storyParagraph2;
    private String storyParagraph3;
    private String storyImageUrl;
    private String storyImageKey;
    private String storyBadgeTitle;
    private String storyBadgeSubtitle;
    
    // Values Section
    private String valuesTitle;
    private String valuesDescription;
    
    // Team Section
    private String teamTitle;
    private String teamSectionTitle;
    private String teamDescription;
    
    // CTA Section
    private String ctaTitle;
    private String ctaDescription;
    private String ctaButton1Text;
    private String ctaButton1Link;
    private String ctaButton2Text;
    private String ctaButton2Link;
    
    public AboutDto(About about) {
        this.id = about.getId();
        this.title = about.getTitle();
        this.heroTitle = about.getHeroTitle();
        this.heroDescription = about.getHeroDescription();
        this.heroButtonText = about.getHeroButtonText();
        this.heroButtonLink = about.getHeroButtonLink();
        this.heroImageUrl = about.getHeroImageUrl();
        this.heroImageKey = about.getHeroImageKey();
        this.mission = about.getMission();
        this.vision = about.getVision();
        this.storyTitle = about.getStoryTitle();
        this.story = about.getStory();
        this.storyParagraph1 = about.getStoryParagraph1();
        this.storyParagraph2 = about.getStoryParagraph2();
        this.storyParagraph3 = about.getStoryParagraph3();
        this.storyImageUrl = about.getStoryImageUrl();
        this.storyImageKey = about.getStoryImageKey();
        this.storyBadgeTitle = about.getStoryBadgeTitle();
        this.storyBadgeSubtitle = about.getStoryBadgeSubtitle();
        this.valuesTitle = about.getValuesTitle();
        this.valuesDescription = about.getValuesDescription();
        this.teamTitle = about.getTeamTitle();
        this.teamSectionTitle = about.getTeamSectionTitle();
        this.teamDescription = about.getTeamDescription();
        this.ctaTitle = about.getCtaTitle();
        this.ctaDescription = about.getCtaDescription();
        this.ctaButton1Text = about.getCtaButton1Text();
        this.ctaButton1Link = about.getCtaButton1Link();
        this.ctaButton2Text = about.getCtaButton2Text();
        this.ctaButton2Link = about.getCtaButton2Link();
    }
}