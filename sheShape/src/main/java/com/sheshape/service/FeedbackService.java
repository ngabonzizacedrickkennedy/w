package com.sheshape.service;

import com.sheshape.dto.FeedbackDto;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface FeedbackService {
    FeedbackDto createFeedback(Long userId, Long programId, Boolean isTransformed, Integer rating, String story,
                                MultipartFile beforeImage, MultipartFile afterImage);
    FeedbackDto updateFeedback(Long feedbackId, Boolean isTransformed, Integer rating, String story,
                                MultipartFile beforeImage, MultipartFile afterImage);
    List<FeedbackDto> getUserFeedbacks(Long userId);
    List<FeedbackDto> getSuccessStories();
    Long getTransformedCount();
    Double getAverageRating();
    void deleteFeedback(Long feedbackId);
}