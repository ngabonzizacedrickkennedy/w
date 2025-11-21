package com.sheshape.controller;

import com.sheshape.dto.GymProgramDto;
import com.sheshape.dto.GymSessionDto;
import com.sheshape.dto.UserDto;
import com.sheshape.dto.UserGymProgramDto;
import com.sheshape.service.CompletedSessionService;
import com.sheshape.service.GymProgramService;
import com.sheshape.service.UserService;
import com.sheshape.service.subscription.SubscriptionService;
import com.sheshape.exception.BadRequestException;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/gym")
public class GymProgramController {

    private final GymProgramService gymProgramService;
    private final UserService userService;
    private final CompletedSessionService completedSessionService;
    private final SubscriptionService subscriptionService;

public GymProgramController(
        GymProgramService gymProgramService, 
        UserService userService,
        CompletedSessionService completedSessionService,
        SubscriptionService subscriptionService) {
    this.gymProgramService = gymProgramService;
    this.userService = userService;
    this.completedSessionService = completedSessionService;
    this.subscriptionService = subscriptionService;  // ADD THIS LINE
}

    @GetMapping("/programs")
    public ResponseEntity<List<GymProgramDto>> getAllActivePrograms() {
        return ResponseEntity.ok(gymProgramService.getActiveGymPrograms());
    }
    
    @GetMapping("/programs/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<GymProgramDto>> getAllPrograms() {
        return ResponseEntity.ok(gymProgramService.getAllGymPrograms());
    }
    
    @GetMapping("/programs/{id}")
    public ResponseEntity<GymProgramDto> getProgramById(@PathVariable Long id) {
        return ResponseEntity.ok(gymProgramService.getGymProgramById(id));
    }
    
    @GetMapping("/trainer/{trainerId}/programs")
    public ResponseEntity<List<GymProgramDto>> getProgramsByTrainer(@PathVariable Long trainerId) {
        return ResponseEntity.ok(gymProgramService.getGymProgramsByTrainer(trainerId));
    }
    
    @PostMapping("/programs")
    @PreAuthorize("hasRole('TRAINER') or hasRole('ADMIN')")
    public ResponseEntity<GymProgramDto> createProgram(@Valid @RequestBody GymProgramDto programDto) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(gymProgramService.createGymProgram(programDto));
    }
    
    @PutMapping("/programs/{id}")
    @PreAuthorize("hasRole('TRAINER') or hasRole('ADMIN')")
    public ResponseEntity<GymProgramDto> updateProgram(
            @PathVariable Long id, 
            @Valid @RequestBody GymProgramDto programDto) {
        return ResponseEntity.ok(gymProgramService.updateGymProgram(id, programDto));
    }
    
    @DeleteMapping("/programs/{id}")
    @PreAuthorize("hasRole('TRAINER') or hasRole('ADMIN')")
    public ResponseEntity<Void> deleteProgram(@PathVariable Long id) {
        gymProgramService.deleteGymProgram(id);
        return ResponseEntity.noContent().build();
    }
    
    // Session endpoints
    
    @GetMapping("/programs/{programId}/sessions")
    public ResponseEntity<List<GymSessionDto>> getProgramSessions(@PathVariable Long programId) {
        return ResponseEntity.ok(gymProgramService.getSessionsByProgramId(programId));
    }
    
    @GetMapping("/sessions/{sessionId}")
    public ResponseEntity<GymSessionDto> getSessionById(@PathVariable Long sessionId) {
        return ResponseEntity.ok(gymProgramService.getSessionById(sessionId));
    }
    
    @PostMapping("/programs/{programId}/sessions")
    @PreAuthorize("hasRole('TRAINER') or hasRole('ADMIN')")
    public ResponseEntity<GymSessionDto> createSession(
            @PathVariable Long programId,
            @Valid @RequestBody GymSessionDto sessionDto) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(gymProgramService.createSession(programId, sessionDto));
    }
    
    @PutMapping("/sessions/{sessionId}")
    @PreAuthorize("hasRole('TRAINER') or hasRole('ADMIN')")
    public ResponseEntity<GymSessionDto> updateSession(
            @PathVariable Long sessionId,
            @Valid @RequestBody GymSessionDto sessionDto) {
        return ResponseEntity.ok(gymProgramService.updateSession(sessionId, sessionDto));
    }
    
    @DeleteMapping("/sessions/{sessionId}")
    @PreAuthorize("hasRole('TRAINER') or hasRole('ADMIN')")
    public ResponseEntity<Void> deleteSession(@PathVariable Long sessionId) {
        gymProgramService.deleteSession(sessionId);
        return ResponseEntity.noContent().build();
    }
    
    // User gym program endpoints
    
    @GetMapping("/users/{userId}/programs")
    @PreAuthorize("hasRole('ADMIN') or hasRole('NUTRITIONIST') or hasRole('TRAINER') or @userSecurity.isCurrentUser(#userId)")
    public ResponseEntity<List<UserGymProgramDto>> getUserPrograms(@PathVariable Long userId) {
        List<UserGymProgramDto> programs = gymProgramService.getUserGymPrograms(userId);
        
        // Add completed sessions and progress to each program
        programs.forEach(program -> {
            List<Long> completedIds = completedSessionService.getCompletedSessionIds(userId, program.getProgramId());
            int progress = completedSessionService.calculateProgressPercentage(userId, program.getProgramId());
            
            program.setCompletedSessionIds(completedIds);
            program.setProgressPercentage(progress);
        });
        
        return ResponseEntity.ok(programs);
    }
    
    @GetMapping("/programs/{programId}/users")
    @PreAuthorize("hasRole('TRAINER') or hasRole('ADMIN')")
    public ResponseEntity<List<UserGymProgramDto>> getProgramUsers(@PathVariable Long programId) {
        return ResponseEntity.ok(gymProgramService.getUsersForGymProgram(programId));
    }
    
    @PostMapping("/users/{userId}/programs/{programId}/purchase")
    @PreAuthorize("hasRole('ADMIN') or @userSecurity.isCurrentUser(#userId)")
    public ResponseEntity<UserGymProgramDto> purchaseProgram(
            @PathVariable Long userId, 
            @PathVariable Long programId) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(gymProgramService.purchaseGymProgram(userId, programId));
    }
    
    @PutMapping("/users/{userId}/programs/{programId}/status")
    @PreAuthorize("hasRole('ADMIN') or @userSecurity.isCurrentUser(#userId)")
    public ResponseEntity<UserGymProgramDto> updateUserProgramStatus(
            @PathVariable Long userId, 
            @PathVariable Long programId, 
            @RequestParam String status) {
        return ResponseEntity.ok(gymProgramService.updateUserGymProgramStatus(userId, programId, status));
    }
    
    @PutMapping("/users/{userId}/programs/{programId}/last-watched")
    @PreAuthorize("hasRole('ADMIN') or @userSecurity.isCurrentUser(#userId)")
    public ResponseEntity<UserGymProgramDto> updateLastWatchedSession(
            @PathVariable Long userId, 
            @PathVariable Long programId, 
            @RequestParam Long sessionId) {
        return ResponseEntity.ok(gymProgramService.updateLastWatchedSession(userId, programId, sessionId));
    }
    
    // ============================================================================
    // CURRENT USER ENDPOINTS - Enhanced with Completed Sessions Tracking
    // ============================================================================
    
    /**
     * Get user's enrolled programs with progress and completed sessions (current user)
     */
    @GetMapping("/my-programs")
    public ResponseEntity<List<UserGymProgramDto>> getCurrentUserPrograms() {
        Long userId = userService.getCurrentUser().getId();
        List<UserGymProgramDto> programs = gymProgramService.getUserGymPrograms(userId);
        
        // Add completed sessions and progress to each program
        programs.forEach(program -> {
            List<Long> completedIds = completedSessionService.getCompletedSessionIds(userId, program.getProgramId());
            int progress = completedSessionService.calculateProgressPercentage(userId, program.getProgramId());
            
            program.setCompletedSessionIds(completedIds);
            program.setProgressPercentage(progress);
        });
        
        return ResponseEntity.ok(programs);
    }
    
    /**
     * Purchase/enroll in a program (current user)
     */
    @PostMapping("/programs/{programId}/purchase")
    public ResponseEntity<UserGymProgramDto> purchaseProgramCurrentUser(@PathVariable Long programId) {
        Long userId = userService.getCurrentUser().getId();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(gymProgramService.purchaseGymProgram(userId, programId));
    }
    
    /**
     * Update last watched session (current user)
     */
    @PutMapping("/programs/{programId}/last-watched")
    public ResponseEntity<UserGymProgramDto> updateLastWatchedSessionCurrentUser(
            @PathVariable Long programId, 
            @RequestParam Long sessionId) {
        Long userId = userService.getCurrentUser().getId();
        return ResponseEntity.ok(gymProgramService.updateLastWatchedSession(userId, programId, sessionId));
    }
    
    /**
     * Mark a session as completed (current user)
     * This is the KEY endpoint that marks sessions as watched permanently
     */
    @PostMapping("/programs/{programId}/sessions/{sessionId}/complete")
    public ResponseEntity<Map<String, Object>> markSessionCompleted(
            @PathVariable Long programId,
            @PathVariable Long sessionId) {
        Long userId = userService.getCurrentUser().getId();
        
        // Mark session as completed
        completedSessionService.markSessionCompleted(userId, sessionId);
        
        // Get updated progress
        int progressPercentage = completedSessionService.calculateProgressPercentage(userId, programId);
        List<Long> completedSessionIds = completedSessionService.getCompletedSessionIds(userId, programId);
        
        return ResponseEntity.ok(Map.of(
            "message", "Session marked as completed",
            "progressPercentage", progressPercentage,
            "completedSessionIds", completedSessionIds
        ));
    }
    
    /**
     * Get completed session IDs for a program (current user)
     */
    @GetMapping("/programs/{programId}/completed-sessions")
    public ResponseEntity<List<Long>> getCompletedSessions(@PathVariable Long programId) {
        Long userId = userService.getCurrentUser().getId();
        List<Long> completedSessionIds = completedSessionService.getCompletedSessionIds(userId, programId);
        return ResponseEntity.ok(completedSessionIds);
    }
    
    /**
     * Get progress percentage for a program (current user)
     */
    @GetMapping("/programs/{programId}/progress")
    public ResponseEntity<Map<String, Integer>> getProgramProgress(@PathVariable Long programId) {
        Long userId = userService.getCurrentUser().getId();
        int progressPercentage = completedSessionService.calculateProgressPercentage(userId, programId);
        return ResponseEntity.ok(Map.of("progressPercentage", progressPercentage));
    }
    @GetMapping("/suggested-sessions")
public ResponseEntity<List<GymSessionDto>> getSuggestedSessions() {
    return ResponseEntity.ok(gymProgramService.getSuggestedSessionsForUser());
}
@PostMapping("/programs/{programId}/enroll-with-subscription")
@PreAuthorize("hasRole('CLIENT')")
public ResponseEntity<UserGymProgramDto> enrollWithSubscription(@PathVariable Long programId) {
    UserDto currentUser = userService.getCurrentUser();
    
    if (!subscriptionService.hasActiveSubscription(currentUser.getId())) {
        throw new BadRequestException("Active subscription required");
    }
    
    UserGymProgramDto enrollment = gymProgramService.purchaseGymProgram(
        currentUser.getId(), 
        programId
    );
    
    return ResponseEntity.status(HttpStatus.CREATED).body(enrollment);
}
}