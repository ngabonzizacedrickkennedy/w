package com.sheshape.service;

import com.sheshape.dto.HomeSettingsDto;
import org.springframework.web.multipart.MultipartFile;

public interface HomeSettingsService {
    HomeSettingsDto getHomeSettings();
    HomeSettingsDto updateHeroImage(MultipartFile image);
    HomeSettingsDto updateCtaBackground(MultipartFile image);
}