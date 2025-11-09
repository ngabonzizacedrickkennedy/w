package com.sheshape.service.impl;

import com.sheshape.dto.HomeSettingsDto;
import com.sheshape.model.HomeSettings;
import com.sheshape.repository.HomeSettingsRepository;
import com.sheshape.service.FileStorageService;
import com.sheshape.service.HomeSettingsService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@RequiredArgsConstructor
@Slf4j
public class HomeSettingsServiceImpl implements HomeSettingsService {
    
    private final HomeSettingsRepository homeSettingsRepository;
    private final FileStorageService fileStorageService;
    
    @Override
    @Transactional(readOnly = true)
    public HomeSettingsDto getHomeSettings() {
        HomeSettings settings = homeSettingsRepository.findFirstByOrderByIdDesc()
                .orElseGet(() -> {
                    HomeSettings newSettings = new HomeSettings();
                    return homeSettingsRepository.save(newSettings);
                });
        return new HomeSettingsDto(settings);
    }
    
    @Override
    @Transactional
    public HomeSettingsDto updateHeroImage(MultipartFile image) {
        HomeSettings settings = homeSettingsRepository.findFirstByOrderByIdDesc()
                .orElseGet(HomeSettings::new);
        
        if (settings.getHeroImageKey() != null) {
            fileStorageService.deleteFile(settings.getHeroImageKey());
        }
        
        String fileKey = fileStorageService.uploadFile(image, "home/");
        settings.setHeroImageKey(fileKey);
        settings.setHeroImageUrl(fileStorageService.getFileUrl(fileKey));
        
        settings = homeSettingsRepository.save(settings);
        return new HomeSettingsDto(settings);
    }
    
    @Override
    @Transactional
    public HomeSettingsDto updateCtaBackground(MultipartFile image) {
        HomeSettings settings = homeSettingsRepository.findFirstByOrderByIdDesc()
                .orElseGet(HomeSettings::new);
        
        if (settings.getCtaBackgroundKey() != null) {
            fileStorageService.deleteFile(settings.getCtaBackgroundKey());
        }
        
        String fileKey = fileStorageService.uploadFile(image, "home/");
        settings.setCtaBackgroundKey(fileKey);
        settings.setCtaBackgroundUrl(fileStorageService.getFileUrl(fileKey));
        
        settings = homeSettingsRepository.save(settings);
        return new HomeSettingsDto(settings);
    }
}