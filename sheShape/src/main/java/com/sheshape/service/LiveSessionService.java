package com.sheshape.service;

import com.sheshape.dto.LiveSessionDto;
import com.sheshape.dto.LiveSessionViewerDto;
import com.sheshape.model.LiveSession;
import com.sheshape.model.LiveSessionViewer;
import com.sheshape.model.User;
import com.sheshape.repository.LiveSessionRepository;
import com.sheshape.repository.LiveSessionViewerRepository;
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
    private final LiveSessionViewerRepository viewerRepository;
    private final UserRepository userRepository;
    
    @Transactional
    public LiveSessionDto startLiveSession(String sessionTitle) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User trainer = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("Trainer not found"));
        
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
        
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        if (!session.getTrainer().getEmail().equals(email)) {
            throw new RuntimeException("Unauthorized to end this session");
        }
        
        session.setStatus(LiveSession.SessionStatus.ENDED);
        session.setEndTime(LocalDateTime.now());
        
        // Mark all viewers as left
        List<LiveSessionViewer> activeViewers = viewerRepository.findActiveViewersBySessionId(sessionId);
        activeViewers.forEach(viewer -> viewer.setLeftAt(LocalDateTime.now()));
        viewerRepository.saveAll(activeViewers);
        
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
            String email = SecurityContextHolder.getContext().getAuthentication().getName();
            
            if (email == null || email.equals("anonymousUser")) {
                return null;
            }
            
            User trainer = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Trainer not found: " + email));
            
            return liveSessionRepository.findByTrainerAndStatus(trainer, LiveSession.SessionStatus.LIVE)
                .map(this::convertToDto)
                .orElse(null);
        } catch (Exception e) {
            System.err.println("Error in getCurrentTrainerSession: " + e.getMessage());
            e.printStackTrace();
            return null;
        }
    }
    
    @Transactional
    public void joinSession(Long sessionId) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        LiveSession session = liveSessionRepository.findById(sessionId)
            .orElseThrow(() -> new RuntimeException("Live session not found"));
        
        // Check if already viewing
        if (viewerRepository.findActiveViewerBySessionAndUser(sessionId, user.getId()).isEmpty()) {
            LiveSessionViewer viewer = new LiveSessionViewer();
            viewer.setSession(session);
            viewer.setUser(user);
            viewer.setJoinedAt(LocalDateTime.now());
            viewerRepository.save(viewer);
            
            session.setViewerCount(session.getViewerCount() + 1);
            liveSessionRepository.save(session);
        }
    }
    
    @Transactional
    public void leaveSession(Long sessionId) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        LiveSession session = liveSessionRepository.findById(sessionId)
            .orElseThrow(() -> new RuntimeException("Live session not found"));
        
        viewerRepository.findActiveViewerBySessionAndUser(sessionId, user.getId())
            .ifPresent(viewer -> {
                viewer.setLeftAt(LocalDateTime.now());
                viewerRepository.save(viewer);
                
                if (session.getViewerCount() > 0) {
                    session.setViewerCount(session.getViewerCount() - 1);
                    liveSessionRepository.save(session);
                }
            });
    }
    
    @Transactional(readOnly = true)
    public List<LiveSessionViewerDto> getSessionViewers(Long sessionId) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        LiveSession session = liveSessionRepository.findById(sessionId)
            .orElseThrow(() -> new RuntimeException("Live session not found"));
        
        if (!session.getTrainer().getEmail().equals(email)) {
            throw new RuntimeException("Unauthorized");
        }
        
        return viewerRepository.findActiveViewersBySessionId(sessionId)
            .stream()
            .map(this::convertViewerToDto)
            .collect(Collectors.toList());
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
    
    private LiveSessionViewerDto convertViewerToDto(LiveSessionViewer viewer) {
        LiveSessionViewerDto dto = new LiveSessionViewerDto();
        dto.setId(viewer.getId());
        dto.setEmail(viewer.getUser().getEmail());
        dto.setFullName(viewer.getUser().getProfile() != null ?
            viewer.getUser().getProfile().getFirstName() + " " + viewer.getUser().getProfile().getLastName() :
            viewer.getUser().getUsername());
        dto.setProfilePicture(viewer.getUser().getProfile() != null ?
            viewer.getUser().getProfile().getProfilePictureUrl() : null);
        return dto;
    }
}