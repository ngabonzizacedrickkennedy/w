package com.sheshape.service.impl;

import com.sheshape.dto.FeedbackDto;
import com.sheshape.exception.BadRequestException;
import com.sheshape.exception.ResourceNotFoundException;
import com.sheshape.model.Feedback;
import com.sheshape.model.GymProgram;
import com.sheshape.model.User;
import com.sheshape.repository.FeedbackRepository;
import com.sheshape.repository.GymProgramRepository;
import com.sheshape.repository.UserRepository;
import com.sheshape.service.FeedbackService;
import com.sheshape.service.FileStorageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class FeedbackServiceImpl implements FeedbackService {
    
    private final FeedbackRepository feedbackRepository;
    private final UserRepository userRepository;
    private final GymProgramRepository gymProgramRepository;
    private final FileStorageService fileStorageService;
    
    @Override
    @Transactional
    public FeedbackDto createFeedback(Long userId, Long programId, Boolean isTransformed, Integer rating, String story,
                                       MultipartFile beforeImage, MultipartFile afterImage) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        GymProgram program = null;
        if (programId != null) {
            program = gymProgramRepository.findById(programId)
                    .orElseThrow(() -> new ResourceNotFoundException("Program not found"));
        }
        
        Feedback feedback = new Feedback();
        feedback.setUser(user);
        feedback.setProgram(program);
        feedback.setIsTransformed(isTransformed != null ? isTransformed : false);
        feedback.setRating(rating);
        feedback.setStory(story);
        
        if (beforeImage != null && !beforeImage.isEmpty()) {
            String beforeKey = fileStorageService.uploadFile(beforeImage, "feedback/");
            feedback.setBeforeImageKey(beforeKey);
            feedback.setBeforeImageUrl(fileStorageService.getFileUrl(beforeKey));
        }
        
        if (afterImage != null && !afterImage.isEmpty()) {
            String afterKey = fileStorageService.uploadFile(afterImage, "feedback/");
            feedback.setAfterImageKey(afterKey);
            feedback.setAfterImageUrl(fileStorageService.getFileUrl(afterKey));
        }
        
        feedback = feedbackRepository.save(feedback);
        return new FeedbackDto(feedback);
    }
    
    @Override
    @Transactional
    public FeedbackDto updateFeedback(Long feedbackId, Boolean isTransformed, Integer rating, String story,
                                       MultipartFile beforeImage, MultipartFile afterImage) {
        Feedback feedback = feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new ResourceNotFoundException("Feedback not found"));
        
        if (isTransformed != null) {
            feedback.setIsTransformed(isTransformed);
        }
        
        if (rating != null) {
            feedback.setRating(rating);
        }
        
        if (story != null) {
            feedback.setStory(story);
        }
        
        if (beforeImage != null && !beforeImage.isEmpty()) {
            if (feedback.getBeforeImageKey() != null) {
                fileStorageService.deleteFile(feedback.getBeforeImageKey());
            }
            String beforeKey = fileStorageService.uploadFile(beforeImage, "feedback/");
            feedback.setBeforeImageKey(beforeKey);
            feedback.setBeforeImageUrl(fileStorageService.getFileUrl(beforeKey));
        }
        
        if (afterImage != null && !afterImage.isEmpty()) {
            if (feedback.getAfterImageKey() != null) {
                fileStorageService.deleteFile(feedback.getAfterImageKey());
            }
            String afterKey = fileStorageService.uploadFile(afterImage, "feedback/");
            feedback.setAfterImageKey(afterKey);
            feedback.setAfterImageUrl(fileStorageService.getFileUrl(afterKey));
        }
        
        feedback = feedbackRepository.save(feedback);
        return new FeedbackDto(feedback);
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<FeedbackDto> getUserFeedbacks(Long userId) {
        return feedbackRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(FeedbackDto::new)
                .collect(Collectors.toList());
    }
    
    @Override
    @Transactional(readOnly = true)
    public List<FeedbackDto> getSuccessStories() {
        return feedbackRepository.findByStoryIsNotNullOrderByCreatedAtDesc()
                .stream()
                .map(FeedbackDto::new)
                .collect(Collectors.toList());
    }
    
    @Override
    @Transactional(readOnly = true)
    public Long getTransformedCount() {
        return feedbackRepository.countTransformed();
    }
    
    @Override
    @Transactional(readOnly = true)
    public Double getAverageRating() {
        Double avg = feedbackRepository.getAverageRating();
        return avg != null ? Math.round(avg * 10.0) / 10.0 : 0.0;
    }
    
    @Override
    @Transactional
    public void deleteFeedback(Long feedbackId) {
        Feedback feedback = feedbackRepository.findById(feedbackId)
                .orElseThrow(() -> new ResourceNotFoundException("Feedback not found"));
        
        if (feedback.getBeforeImageKey() != null) {
            fileStorageService.deleteFile(feedback.getBeforeImageKey());
        }
        if (feedback.getAfterImageKey() != null) {
            fileStorageService.deleteFile(feedback.getAfterImageKey());
        }
        
        feedbackRepository.delete(feedback);
    }
}