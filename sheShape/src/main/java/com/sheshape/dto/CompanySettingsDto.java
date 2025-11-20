package com.sheshape.dto;

import com.sheshape.model.CompanySettings;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CompanySettingsDto {
    private Long id;
    private String companyName;
    private String companyDescription;
    private String addressLine1;
    private String addressLine2;
    private String city;
    private String state;
    private String country;
    private String postalCode;
    private Double latitude;
    private Double longitude;
    private String googleMapsApiKey;
    private String contactEmail;
    private String supportEmail;
    private String phone;
    private String businessHours;
    private String instagramUrl;
    private String facebookUrl;
    private String twitterUrl;
    private String youtubeUrl;
    
    public CompanySettingsDto(CompanySettings settings) {
        this.id = settings.getId();
        this.companyName = settings.getCompanyName();
        this.companyDescription = settings.getCompanyDescription();
        this.addressLine1 = settings.getAddressLine1();
        this.addressLine2 = settings.getAddressLine2();
        this.city = settings.getCity();
        this.state = settings.getState();
        this.country = settings.getCountry();
        this.postalCode = settings.getPostalCode();
        this.latitude = settings.getLatitude();
        this.longitude = settings.getLongitude();
        this.googleMapsApiKey = settings.getGoogleMapsApiKey();
        this.contactEmail = settings.getContactEmail();
        this.supportEmail = settings.getSupportEmail();
        this.phone = settings.getPhone();
        this.businessHours = settings.getBusinessHours();
        this.instagramUrl = settings.getInstagramUrl();
        this.facebookUrl = settings.getFacebookUrl();
        this.twitterUrl = settings.getTwitterUrl();
        this.youtubeUrl = settings.getYoutubeUrl();
    }
}