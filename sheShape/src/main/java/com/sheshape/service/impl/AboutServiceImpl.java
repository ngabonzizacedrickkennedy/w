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
        about.setMission(aboutDto.getMission());
        about.setVision(aboutDto.getVision());
        about.setStoryTitle(aboutDto.getStoryTitle());
        about.setStoryParagraph1(aboutDto.getStoryParagraph1());
        about.setStoryParagraph2(aboutDto.getStoryParagraph2());
        about.setStoryParagraph3(aboutDto.getStoryParagraph3());
        
        // Preserve existing storyImageUrl and storyImageKey if not provided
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
        about.setTeamDescription(aboutDto.getTeamDescription());
        about.setCtaTitle(aboutDto.getCtaTitle());
        about.setCtaDescription(aboutDto.getCtaDescription());
        about.setCtaButton1Text(aboutDto.getCtaButton1Text());
        about.setCtaButton1Link(aboutDto.getCtaButton1Link());
        about.setCtaButton2Text(aboutDto.getCtaButton2Text());
        about.setCtaButton2Link(aboutDto.getCtaButton2Link());
        
        about = aboutRepository.save(about);
        return new AboutDto(about);
    }
    
    @Override
    @Transactional
    public AboutDto updateStoryImage(MultipartFile image) {
        About about = aboutRepository.findFirstByOrderByIdDesc()
                .orElse(new About());
        
        if (about.getStoryImageKey() != null) {
            try {
                fileStorageService.deleteFile(about.getStoryImageKey());
            } catch (Exception e) {
                log.warn("Failed to delete old story image: {}", e.getMessage());
            }
        }
        
        String fileKey = fileStorageService.uploadFile(image, "about/");
        about.setStoryImageKey(fileKey);
        about.setStoryImageUrl(fileStorageService.getFileUrl(fileKey));
        
        about = aboutRepository.save(about);
        return new AboutDto(about);
    }
    
    private About createDefaultAbout() {
        About about = new About();
        about.setTitle("About SheShape");
        about.setHeroTitle("Our Mission");
        about.setHeroDescription("At SheShape, we're dedicated to empowering women through fitness, nutrition, and community support. We believe every woman deserves to feel strong, confident, and healthy in her body.");
        about.setHeroButtonText("Discover Our Programs");
        about.setHeroButtonLink("/programs");
        about.setMission("Empowering women to achieve their fitness goals through personalized training, nutrition guidance, and unwavering support.");
        about.setVision("To create a world where every woman has access to the tools, knowledge, and support needed to achieve optimal health and wellness.");
        about.setStoryTitle("Our Story");
        about.setStoryParagraph1("SheShape was founded in 2020 by fitness trainer Sarah Johnson and nutritionist Emma Chen, who recognized a significant gap in the fitness industry: programs designed specifically for women's unique physiological needs and goals.");
        about.setStoryParagraph2("Having worked with hundreds of female clients, they understood that women often face different challenges when it comes to fitness and nutrition—from hormonal fluctuations to societal pressures and busy schedules balancing careers and family responsibilities.");
        about.setStoryParagraph3("What began as a small online community has grown into a comprehensive platform serving thousands of women worldwide, offering personalized workout programs, nutrition plans, and a supportive community where every woman can thrive.");
        about.setStoryBadgeTitle("5+");
        about.setStoryBadgeSubtitle("Years of Excellence");
        about.setValuesTitle("Our Core Values");
        about.setValuesDescription("We are guided by principles that ensure every woman receives the highest quality support on her fitness journey.");
        about.setTeamTitle("Meet Our Expert Team");
        about.setTeamDescription("Our diverse team of certified professionals is passionate about helping you achieve your goals.");
        about.setCtaTitle("Ready to Transform Your Life?");
        about.setCtaDescription("Join thousands of women who have already started their journey with SheShape. Get personalized programs, expert guidance, and a supportive community to help you succeed.");
        about.setCtaButton1Text("Browse Programs");
        about.setCtaButton1Link("/programs");
        about.setCtaButton2Text("Contact Us");
        about.setCtaButton2Link("/contact");
        
        return aboutRepository.save(about);
    }
}