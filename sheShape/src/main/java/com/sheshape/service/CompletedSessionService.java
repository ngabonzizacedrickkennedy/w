package com.sheshape.service;

import com.sheshape.exception.ResourceNotFoundException;
import com.sheshape.model.CompletedSession;
import com.sheshape.model.GymSession;
import com.sheshape.model.User;
import com.sheshape.repository.CompletedSessionRepository;
import com.sheshape.repository.GymSessionRepository;
import com.sheshape.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CompletedSessionService {
    
    private final CompletedSessionRepository completedSessionRepository;
    private final GymSessionRepository gymSessionRepository;
    private final UserRepository userRepository;
    
    /**
     * Mark a session as completed for a user
     */
    @Transactional
    public void markSessionCompleted(Long userId, Long sessionId) {
        // Check if already completed
        if (completedSessionRepository.findByUserIdAndSessionId(userId, sessionId).isPresent()) {
            return; // Already completed
        }
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        
        GymSession session = gymSessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found with id: " + sessionId));
        
        CompletedSession completedSession = new CompletedSession();
        completedSession.setUser(user);
        completedSession.setSession(session);
        
        completedSessionRepository.save(completedSession);
    }
    
    /**
     * Check if a session is completed by a user
     */
    public boolean isSessionCompleted(Long userId, Long sessionId) {
        return completedSessionRepository.findByUserIdAndSessionId(userId, sessionId).isPresent();
    }
    
    /**
     * Get all completed session IDs for a user in a program
     */
    public List<Long> getCompletedSessionIds(Long userId, Long programId) {
        return completedSessionRepository.findByUserIdAndProgramId(userId, programId)
                .stream()
                .map(cs -> cs.getSession().getId())
                .collect(Collectors.toList());
    }
    
    /**
     * Calculate progress percentage for a user in a program
     */
    public int calculateProgressPercentage(Long userId, Long programId) {
        List<GymSession> allSessions = gymSessionRepository.findByProgramId(programId);
        
        if (allSessions.isEmpty()) {
            return 0;
        }
        
        long completedCount = completedSessionRepository.countCompletedSessionsByUserAndProgram(userId, programId);
        
        return (int) Math.round((double) completedCount / allSessions.size() * 100);
    }
}