package com.sheshape.controller;

import com.sheshape.dto.AboutDto;
import com.sheshape.service.AboutService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/about")
@RequiredArgsConstructor
public class AboutController {
    
    private final AboutService aboutService;
    
    @GetMapping
    public ResponseEntity<AboutDto> getAboutSettings() {
        return ResponseEntity.ok(aboutService.getAboutSettings());
    }
    
    @PutMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AboutDto> updateAboutSettings(@Valid @RequestBody AboutDto aboutDto) {
        return ResponseEntity.ok(aboutService.updateAboutSettings(aboutDto));
    }
    
    @PostMapping("/story-image")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AboutDto> updateStoryImage(@RequestParam("image") MultipartFile image) {
        return ResponseEntity.ok(aboutService.updateStoryImage(image));
    }
    
    @PostMapping("/hero-image")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AboutDto> updateHeroImage(@RequestParam("image") MultipartFile image) {
        return ResponseEntity.ok(aboutService.updateHeroImage(image));
    }
}