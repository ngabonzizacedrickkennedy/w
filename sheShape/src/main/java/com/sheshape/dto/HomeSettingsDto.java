package com.sheshape.dto;

import com.sheshape.model.HomeSettings;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class HomeSettingsDto {
    private Long id;
    private String heroImageUrl;
    private String ctaBackgroundUrl;
    
    public HomeSettingsDto(HomeSettings settings) {
        this.id = settings.getId();
        this.heroImageUrl = settings.getHeroImageUrl();
        this.ctaBackgroundUrl = settings.getCtaBackgroundUrl();
    }
}