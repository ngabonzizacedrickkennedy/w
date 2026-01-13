package com.sheshape.dto.profile;

import com.sheshape.model.profile.Profile.Gender;
import com.sheshape.model.profile.FitnessProfile.FitnessLevel;
import com.sheshape.model.profile.FitnessProfile.FitnessGoal;
import com.sheshape.model.profile.FitnessProfile.ActivityType;
import com.sheshape.model.profile.UserPreferences.PrivacyLevel;
import com.sheshape.model.User.Role;
import lombok.Data;
import lombok.Builder;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class ProfileResponseDTO {

  
    private Long id;

  
    private String firstName;
    private String lastName;
    private LocalDate dateOfBirth;
    private Gender gender;
    private String phoneNumber;
    private String profilePictureUrl;


    private Integer heightCm;
    private Double currentWeightKg;
    private Double targetWeightKg;

  
    private FitnessLevel fitnessLevel;
    private FitnessGoal primaryGoal;

  
    private List<String> secondaryGoals;
    private List<String> preferredActivityTypes;
    private Integer workoutFrequency;
    private Integer workoutDuration;
    private List<String> preferredWorkoutDays;
    private List<String> preferredWorkoutTimes;

    private List<String> dietaryRestrictions;
    private List<String> healthConditions;
    private List<String> medications;
    private String emergencyContactName;
    private String emergencyContactPhone;

   
    private String timezone;
    private String language;
    private Boolean emailNotifications;
    private Boolean pushNotifications;
    private PrivacyLevel privacyLevel;

    private Boolean profileCompleted;

 
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}