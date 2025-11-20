package com.sheshape.controller;

import com.sheshape.dto.CompanySettingsDto;
import com.sheshape.service.CompanySettingsService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/company-settings")
@RequiredArgsConstructor
public class CompanySettingsController {
    
    private final CompanySettingsService companySettingsService;
    
    @GetMapping
    public ResponseEntity<CompanySettingsDto> getCompanySettings() {
        return ResponseEntity.ok(companySettingsService.getCompanySettings());
    }
    
    @PutMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CompanySettingsDto> updateCompanySettings(
            @Valid @RequestBody CompanySettingsDto dto) {
        return ResponseEntity.ok(companySettingsService.updateCompanySettings(dto));
    }
}