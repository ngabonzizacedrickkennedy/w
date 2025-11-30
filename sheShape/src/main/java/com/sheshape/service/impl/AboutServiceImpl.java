package com.sheshape.service.impl;

import com.sheshape.dto.AboutDto;
import com.sheshape.exception.ResourceNotFoundException;
import com.sheshape.model.About;
import com.sheshape.repository.AboutRepository;
import com.sheshape.service.AboutService;
import com.sheshape.service.FileStorageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
@Slf4j
public class AboutServiceImpl implements AboutService {
    
    private final AboutRepository aboutRepository;
    private final FileStorageService fileStorageService;

    @Override
@Transactional(readOnly = true)
public AboutDto getAboutSettings() {
    About about = aboutRepository.findFirstByOrderByIdDesc()
            .orElse(null);
    
    if (about == null) {
        // Return default DTO without saving to database
        return createDefaultAboutDto();
    }
    
    return new AboutDto(about);
}
private AboutDto createDefaultAboutDto() {
    AboutDto dto = new AboutDto();
    dto.setTitle("About SheShape");
    dto.setHeroTitle("Transform Your Body, Transform Your Life");
    dto.setHeroDescription("Join thousands of women who have achieved their fitness goals with SheShape");
    dto.setHeroButtonText("Get Started");
    dto.setHeroButtonLink("/register");
    dto.setStoryTitle("Our Story");
    dto.setStoryBadgeTitle("Since 2020");
    dto.setStoryBadgeSubtitle("Empowering Women");
    dto.setStoryParagraph1("SheShape was founded with a simple mission: to empower women to achieve their fitness goals.");
    dto.setStoryParagraph2("We believe every woman deserves access to quality fitness training and nutrition guidance.");
    dto.setStoryParagraph3("Today, we're proud to serve thousands of women worldwide on their fitness journey.");
    dto.setMission("To empower women through fitness and nutrition");
    dto.setVision("A world where every woman has the tools and support to achieve her health goals");
    dto.setValuesTitle("Our Values");
    dto.setValuesDescription("Empowerment, Inclusivity, Excellence, Community");
    dto.setTeamTitle("Meet Our Team");
    dto.setTeamSectionTitle("Expert Trainers & Nutritionists");
    dto.setTeamDescription("Our team of certified professionals is here to guide you every step of the way.");
    dto.setCtaTitle("Ready to Start Your Journey?");
    dto.setCtaDescription("Join SheShape today and transform your life");
    dto.setCtaButton1Text("Get Started");
    dto.setCtaButton1Link("/register");
    dto.setCtaButton2Text("Learn More");
    dto.setCtaButton2Link("/programs");
    return dto;
}
    
    @Override
    @Transactional
    public AboutDto updateAboutSettings(AboutDto aboutDto) {
        About about = aboutRepository.findFirstByOrderByIdDesc()
                .orElse(new About());
        
        about.setTitle(aboutDto.getTitle());
        about.setHeroTitle(aboutDto.getHeroTitle());
        about.setHeroDescription(aboutDto.getHeroDescription());
        about.setHeroButtonText(aboutDto.getHeroButtonText());
        about.setHeroButtonLink(aboutDto.getHeroButtonLink());
        
        // Hero Image fields
        if (aboutDto.getHeroImageUrl() != null) {
            about.setHeroImageUrl(aboutDto.getHeroImageUrl());
        }
        if (aboutDto.getHeroImageKey() != null) {
            about.setHeroImageKey(aboutDto.getHeroImageKey());
        }
        
        about.setMission(aboutDto.getMission());
        about.setVision(aboutDto.getVision());
        about.setStoryTitle(aboutDto.getStoryTitle());
        about.setStory(aboutDto.getStory());
        about.setStoryParagraph1(aboutDto.getStoryParagraph1());
        about.setStoryParagraph2(aboutDto.getStoryParagraph2());
        about.setStoryParagraph3(aboutDto.getStoryParagraph3());
        
        // Story Image fields
        if (aboutDto.getStoryImageUrl() != null) {
            about.setStoryImageUrl(aboutDto.getStoryImageUrl());
        }
        if (aboutDto.getStoryImageKey() != null) {
            about.setStoryImageKey(aboutDto.getStoryImageKey());
        }
        
        about.setStoryBadgeTitle(aboutDto.getStoryBadgeTitle());
        about.setStoryBadgeSubtitle(aboutDto.getStoryBadgeSubtitle());
        about.setValuesTitle(aboutDto.getValuesTitle());
        about.setValuesDescription(aboutDto.getValuesDescription());
        about.setTeamTitle(aboutDto.getTeamTitle());
        about.setTeamSectionTitle(aboutDto.getTeamSectionTitle());
        about.setTeamDescription(aboutDto.getTeamDescription());
        about.setCtaTitle(aboutDto.getCtaTitle());
        about.setCtaDescription(aboutDto.getCtaDescription());
        about.setCtaButton1Text(aboutDto.getCtaButton1Text());
        about.setCtaButton1Link(aboutDto.getCtaButton1Link());
        about.setCtaButton2Text(aboutDto.getCtaButton2Text());
        about.setCtaButton2Link(aboutDto.getCtaButton2Link());
        
        About savedAbout = aboutRepository.save(about);
        log.info("About settings updated successfully");
        
        return new AboutDto(savedAbout);
    }
    
    @Override
@Transactional
public AboutDto updateStoryImage(MultipartFile image) {
    About about = aboutRepository.findFirstByOrderByIdDesc()
            .orElseGet(() -> {
                log.info("No about settings found, creating default settings for story image upload");
                About defaultAbout = createDefaultAbout();
                return aboutRepository.save(defaultAbout);
            });
    
    // Delete old image if exists
    if (about.getStoryImageKey() != null) {
        try {
            fileStorageService.deleteFile(about.getStoryImageKey());
        } catch (Exception e) {
            log.warn("Failed to delete old story image: {}", e.getMessage());
        }
    }
    
    // Upload new image
    String fileKey = fileStorageService.uploadFile(image, "about/story");
    String imageUrl = fileStorageService.getFileUrl(fileKey);
    
    about.setStoryImageUrl(imageUrl);
    about.setStoryImageKey(fileKey);
    
    About savedAbout = aboutRepository.save(about);
    log.info("Story image updated successfully");
    
    return new AboutDto(savedAbout);
}

@Override
@Transactional
public AboutDto updateHeroImage(MultipartFile image) {
    About about = aboutRepository.findFirstByOrderByIdDesc()
            .orElseGet(() -> {
                log.info("No about settings found, creating default settings for hero image upload");
                About defaultAbout = createDefaultAbout();
                return aboutRepository.save(defaultAbout);
            });
    
    // Delete old image if exists
    if (about.getHeroImageKey() != null) {
        try {
            fileStorageService.deleteFile(about.getHeroImageKey());
        } catch (Exception e) {
            log.warn("Failed to delete old hero image: {}", e.getMessage());
        }
    }
    
    // Upload new image
    String fileKey = fileStorageService.uploadFile(image, "about/hero");
    String imageUrl = fileStorageService.getFileUrl(fileKey);
    
    about.setHeroImageUrl(imageUrl);
    about.setHeroImageKey(fileKey);
    
    About savedAbout = aboutRepository.save(about);
    log.info("Hero image updated successfully");
    
    return new AboutDto(savedAbout);
}
    private About createDefaultAbout() {
    About about = new About();
    about.setTitle("About SheShape");
    about.setHeroTitle("Transform Your Body, Transform Your Life");
    about.setHeroDescription("Join thousands of women who have achieved their fitness goals with SheShape");
    about.setHeroButtonText("Get Started");
    about.setHeroButtonLink("/register");
    about.setStoryTitle("Our Story");
    about.setStoryBadgeTitle("Since 2020");
    about.setStoryBadgeSubtitle("Empowering Women");
    about.setStoryParagraph1("SheShape was founded with a simple mission: to empower women to achieve their fitness goals.");
    about.setStoryParagraph2("We believe every woman deserves access to quality fitness training and nutrition guidance.");
    about.setStoryParagraph3("Today, we're proud to serve thousands of women worldwide on their fitness journey.");
    about.setMission("To empower women through fitness and nutrition");
    about.setVision("A world where every woman has the tools and support to achieve her health goals");
    about.setValuesTitle("Our Values");
    about.setValuesDescription("Empowerment, Inclusivity, Excellence, Community");
    about.setTeamTitle("Meet Our Team");
    about.setTeamSectionTitle("Expert Trainers & Nutritionists");
    about.setTeamDescription("Our team of certified professionals is here to guide you every step of the way.");
    about.setCtaTitle("Ready to Start Your Journey?");
    about.setCtaDescription("Join SheShape today and transform your life");
    about.setCtaButton1Text("Get Started");
    about.setCtaButton1Link("/register");
    about.setCtaButton2Text("Learn More");
    about.setCtaButton2Link("/programs");
    return about;
}
}