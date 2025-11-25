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
                .orElseGet(this::createDefaultAbout);
        return new AboutDto(about);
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
                .orElseThrow(() -> new ResourceNotFoundException("About settings not found"));
        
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
                .orElseThrow(() -> new ResourceNotFoundException("About settings not found"));
        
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
        about.setHeroTitle("Welcome to SheShape");
        about.setHeroDescription("Empowering women to achieve their fitness goals");
        about.setHeroButtonText("Get Started");
        about.setHeroButtonLink("/programs");
        about.setMission("To empower women through fitness");
        about.setVision("A world where every woman feels strong and confident");
        about.setStoryTitle("Our Story");
        about.setStoryParagraph1("We started with a simple mission...");
        about.setStoryParagraph2("Today, we serve thousands of women...");
        about.setStoryParagraph3("Join us on this journey...");
        about.setValuesTitle("Our Values");
        about.setValuesDescription("Empowerment, Community, Excellence");
        about.setTeamTitle("Meet Our Team");
        about.setTeamSectionTitle("The People Behind SheShape");
        about.setTeamDescription("Our team of experts is dedicated to your success");
        about.setCtaTitle("Ready to Start Your Journey?");
        about.setCtaDescription("Join thousands of women transforming their lives");
        about.setCtaButton1Text("View Programs");
        about.setCtaButton1Link("/programs");
        about.setCtaButton2Text("Contact Us");
        about.setCtaButton2Link("/contact");
        
        return aboutRepository.save(about);
    }
}