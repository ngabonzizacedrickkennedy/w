package com.sheshape.service;

import com.sheshape.dto.LiveSessionDto;
import com.sheshape.model.LiveSession;
import com.sheshape.model.User;
import com.sheshape.repository.LiveSessionRepository;
import com.sheshape.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LiveSessionService {
    
    private final LiveSessionRepository liveSessionRepository;
    private final UserRepository userRepository;
    
    @Transactional
    public LiveSessionDto startLiveSession(String sessionTitle) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User trainer = userRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("Trainer not found"));
        
        // Check if trainer already has an active session
        liveSessionRepository.findByTrainerAndStatus(trainer, LiveSession.SessionStatus.LIVE)
            .ifPresent(session -> {
                throw new RuntimeException("You already have an active live session");
            });
        
        LiveSession session = new LiveSession();
        session.setTrainer(trainer);
        session.setSessionTitle(sessionTitle);
        session.setStreamKey(UUID.randomUUID().toString());
        session.setStatus(LiveSession.SessionStatus.LIVE);
        session.setStartTime(LocalDateTime.now());
        session.setViewerCount(0);
        
        LiveSession saved = liveSessionRepository.save(session);
        return convertToDto(saved);
    }
    
    @Transactional
    public void endLiveSession(Long sessionId) {
        LiveSession session = liveSessionRepository.findById(sessionId)
            .orElseThrow(() -> new RuntimeException("Live session not found"));
        
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        if (!session.getTrainer().getUsername().equals(username)) {
            throw new RuntimeException("Unauthorized to end this session");
        }
        
        session.setStatus(LiveSession.SessionStatus.ENDED);
        session.setEndTime(LocalDateTime.now());
        liveSessionRepository.save(session);
    }
    
    @Transactional(readOnly = true)
    public List<LiveSessionDto> getAllLiveSessions() {
        return liveSessionRepository.findByStatus(LiveSession.SessionStatus.LIVE)
            .stream()
            .map(this::convertToDto)
            .collect(Collectors.toList());
    }
    
   @Transactional(readOnly = true)
public LiveSessionDto getCurrentTrainerSession() {
    try {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        
        if (username == null || username.equals("anonymousUser")) {
            return null; // No authenticated user
        }
        
        User trainer = userRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("Trainer not found: " + username));
        
        return liveSessionRepository.findByTrainerAndStatus(trainer, LiveSession.SessionStatus.LIVE)
            .map(this::convertToDto)
            .orElse(null);
    } catch (Exception e) {
        // Log the actual error for debugging
        System.err.println("Error in getCurrentTrainerSession: " + e.getMessage());
        e.printStackTrace();
        return null; // Return null instead of throwing exception
    }
}
    @Transactional
    public void incrementViewerCount(Long sessionId) {
        LiveSession session = liveSessionRepository.findById(sessionId)
            .orElseThrow(() -> new RuntimeException("Live session not found"));
        session.setViewerCount(session.getViewerCount() + 1);
        liveSessionRepository.save(session);
    }
    
    @Transactional
    public void decrementViewerCount(Long sessionId) {
        LiveSession session = liveSessionRepository.findById(sessionId)
            .orElseThrow(() -> new RuntimeException("Live session not found"));
        if (session.getViewerCount() > 0) {
            session.setViewerCount(session.getViewerCount() - 1);
            liveSessionRepository.save(session);
        }
    }
    
    private LiveSessionDto convertToDto(LiveSession session) {
        LiveSessionDto dto = new LiveSessionDto();
        dto.setId(session.getId());
        dto.setTrainerId(session.getTrainer().getId());
        dto.setTrainerName(session.getTrainer().getProfile() != null ? 
            session.getTrainer().getProfile().getFirstName() + " " + session.getTrainer().getProfile().getLastName() : 
            session.getTrainer().getUsername());
        dto.setTrainerProfilePicture(session.getTrainer().getProfile() != null ? 
            session.getTrainer().getProfile().getProfilePictureUrl() : null);
        dto.setSessionTitle(session.getSessionTitle());
        dto.setStreamKey(session.getStreamKey());
        dto.setStatus(session.getStatus().name());
        dto.setStartTime(session.getStartTime());
        dto.setEndTime(session.getEndTime());
        dto.setViewerCount(session.getViewerCount());
        return dto;
    }
}