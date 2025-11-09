package com.sheshape.dto;

import com.sheshape.model.Feedback;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class FeedbackDto {
    private Long id;
    private Long userId;
    private String userName;
    private String userProfileImage;
    private Long programId;
    private String programTitle;
    private Boolean isTransformed;
    private Integer rating;
    private String story;
    private String beforeImageUrl;
    private String afterImageUrl;
    private LocalDateTime createdAt;
    
    public FeedbackDto(Feedback feedback) {
        this.id = feedback.getId();
        this.userId = feedback.getUser().getId();
        this.userName = feedback.getUser().getProfile() != null && feedback.getUser().getProfile().getFirstName() != null ?
                feedback.getUser().getProfile().getFirstName() + " " + (feedback.getUser().getProfile().getLastName() != null ? feedback.getUser().getProfile().getLastName() : "") :
                feedback.getUser().getUsername();
        this.userProfileImage = feedback.getUser().getProfile() != null ? feedback.getUser().getProfile().getProfilePictureUrl() : null;
        this.programId = feedback.getProgram() != null ? feedback.getProgram().getId() : null;
        this.programTitle = feedback.getProgram() != null ? feedback.getProgram().getTitle() : null;
        this.isTransformed = feedback.getIsTransformed();
        this.rating = feedback.getRating();
        this.story = feedback.getStory();
        this.beforeImageUrl = feedback.getBeforeImageUrl();
        this.afterImageUrl = feedback.getAfterImageUrl();
        this.createdAt = feedback.getCreatedAt();
    }
}