package com.sheshape.controller;

import com.sheshape.dto.HomeSettingsDto;
import com.sheshape.service.HomeSettingsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/home-settings")
@RequiredArgsConstructor
public class HomeSettingsController {
    
    private final HomeSettingsService homeSettingsService;
    
    @GetMapping
    public ResponseEntity<HomeSettingsDto> getHomeSettings() {
        return ResponseEntity.ok(homeSettingsService.getHomeSettings());
    }
    
    @PostMapping("/hero-image")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<HomeSettingsDto> updateHeroImage(@RequestParam("image") MultipartFile image) {
        return ResponseEntity.ok(homeSettingsService.updateHeroImage(image));
    }
    
    @PostMapping("/cta-background")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<HomeSettingsDto> updateCtaBackground(@RequestParam("image") MultipartFile image) {
        return ResponseEntity.ok(homeSettingsService.updateCtaBackground(image));
    }
}