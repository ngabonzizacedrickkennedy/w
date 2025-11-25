package com.sheshape.service;

import com.sheshape.dto.AboutDto;
import org.springframework.web.multipart.MultipartFile;

public interface AboutService {
    AboutDto getAboutSettings();
    AboutDto updateAboutSettings(AboutDto aboutDto);
    AboutDto updateStoryImage(MultipartFile image);
    AboutDto updateHeroImage(MultipartFile image);
}