package com.sheshape.controller;

import com.sheshape.dto.FeedbackDto;
import com.sheshape.service.FeedbackService;
import com.sheshape.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/feedbacks")
@RequiredArgsConstructor
public class FeedbackController {
    
    private final FeedbackService feedbackService;
    private final UserService userService;
    
    @PostMapping
    public ResponseEntity<FeedbackDto> createFeedback(
            @RequestParam(required = false) Long programId,
            @RequestParam(required = false) Boolean isTransformed,
            @RequestParam(required = false) Integer rating,
            @RequestParam(required = false) String story,
            @RequestParam(required = false) MultipartFile beforeImage,
            @RequestParam(required = false) MultipartFile afterImage) {
        
        Long userId = userService.getCurrentUser().getId();
        FeedbackDto feedback = feedbackService.createFeedback(userId, programId, isTransformed, rating, story, beforeImage, afterImage);
        return ResponseEntity.ok(feedback);
    }
    
    @PutMapping("/{feedbackId}")
    public ResponseEntity<FeedbackDto> updateFeedback(
            @PathVariable Long feedbackId,
            @RequestParam(required = false) Boolean isTransformed,
            @RequestParam(required = false) Integer rating,
            @RequestParam(required = false) String story,
            @RequestParam(required = false) MultipartFile beforeImage,
            @RequestParam(required = false) MultipartFile afterImage) {
        
        FeedbackDto feedback = feedbackService.updateFeedback(feedbackId, isTransformed, rating, story, beforeImage, afterImage);
        return ResponseEntity.ok(feedback);
    }
    
    @GetMapping("/my-feedbacks")
    public ResponseEntity<List<FeedbackDto>> getMyFeedbacks() {
        Long userId = userService.getCurrentUser().getId();
        return ResponseEntity.ok(feedbackService.getUserFeedbacks(userId));
    }
    
    @GetMapping("/success-stories")
    public ResponseEntity<List<FeedbackDto>> getSuccessStories() {
        return ResponseEntity.ok(feedbackService.getSuccessStories());
    }
    
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("transformedCount", feedbackService.getTransformedCount());
        stats.put("averageRating", feedbackService.getAverageRating());
        return ResponseEntity.ok(stats);
    }
    
    @DeleteMapping("/{feedbackId}")
    public ResponseEntity<Void> deleteFeedback(@PathVariable Long feedbackId) {
        feedbackService.deleteFeedback(feedbackId);
        return ResponseEntity.noContent().build();
    }
}