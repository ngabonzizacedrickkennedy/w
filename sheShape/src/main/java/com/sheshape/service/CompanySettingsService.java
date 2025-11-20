package com.sheshape.service;

import com.sheshape.dto.CompanySettingsDto;

public interface CompanySettingsService {
    CompanySettingsDto getCompanySettings();
    CompanySettingsDto updateCompanySettings(CompanySettingsDto dto);
}