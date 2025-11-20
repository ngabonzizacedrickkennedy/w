package com.sheshape.service.impl;

import com.sheshape.dto.CompanySettingsDto;
import com.sheshape.model.CompanySettings;
import com.sheshape.repository.CompanySettingsRepository;
import com.sheshape.service.CompanySettingsService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class CompanySettingsServiceImpl implements CompanySettingsService {
    
    private final CompanySettingsRepository companySettingsRepository;
    
    @Override
    @Transactional(readOnly = true)
    public CompanySettingsDto getCompanySettings() {
        CompanySettings settings = companySettingsRepository.findFirstByOrderByIdDesc()
                .orElse(createDefaultSettings());
        
        return new CompanySettingsDto(settings);
    }
    
    @Override
    @Transactional
    public CompanySettingsDto updateCompanySettings(CompanySettingsDto dto) {
        CompanySettings settings = companySettingsRepository.findFirstByOrderByIdDesc()
                .orElse(new CompanySettings());
        
        settings.setCompanyName(dto.getCompanyName());
        settings.setCompanyDescription(dto.getCompanyDescription());
        settings.setAddressLine1(dto.getAddressLine1());
        settings.setAddressLine2(dto.getAddressLine2());
        settings.setCity(dto.getCity());
        settings.setState(dto.getState());
        settings.setCountry(dto.getCountry());
        settings.setPostalCode(dto.getPostalCode());
        settings.setLatitude(dto.getLatitude());
        settings.setLongitude(dto.getLongitude());
        settings.setGoogleMapsApiKey(dto.getGoogleMapsApiKey());
        settings.setContactEmail(dto.getContactEmail());
        settings.setSupportEmail(dto.getSupportEmail());
        settings.setPhone(dto.getPhone());
        settings.setBusinessHours(dto.getBusinessHours());
        settings.setInstagramUrl(dto.getInstagramUrl());
        settings.setFacebookUrl(dto.getFacebookUrl());
        settings.setTwitterUrl(dto.getTwitterUrl());
        settings.setYoutubeUrl(dto.getYoutubeUrl());
        
        settings = companySettingsRepository.save(settings);
        log.info("Company settings updated successfully");
        
        return new CompanySettingsDto(settings);
    }
    
    private CompanySettings createDefaultSettings() {
        CompanySettings settings = new CompanySettings();
        settings.setCompanyName("SheShape");
        settings.setAddressLine1("123 Fitness Avenue");
        settings.setCity("San Francisco");
        settings.setState("CA");
        settings.setCountry("United States");
        settings.setPostalCode("94103");
        settings.setContactEmail("info@sheshape.com");
        settings.setSupportEmail("support@sheshape.com");
        settings.setPhone("+1 (800) 123-4567");
        settings.setBusinessHours("Monday - Friday: 9:00 AM - 6:00 PM (PST)\nSaturday: 10:00 AM - 4:00 PM (PST)\nSunday: Closed");
        return settings;
    }
}