package com.sheshape.service.impl;

import com.sheshape.dto.GymProgramDto;
import com.sheshape.dto.GymSessionDto;
import com.sheshape.dto.UserGymProgramDto;
import com.sheshape.exception.BadRequestException;
import com.sheshape.exception.ResourceNotFoundException;
import com.sheshape.model.GymProgram;
import com.sheshape.model.GymSession;
import com.sheshape.model.User;
import com.sheshape.model.UserGymProgram;
import com.sheshape.model.profile.FitnessProfile;
import com.sheshape.repository.GymProgramRepository;
import com.sheshape.repository.GymSessionRepository;
import com.sheshape.repository.UserGymProgramRepository;
import com.sheshape.repository.UserRepository;
import com.sheshape.service.GymProgramService;
import com.sheshape.event.ProgramCreatedEvent;
import com.sheshape.event.SessionAddedEvent;
import com.sheshape.event.UserEnrolledEvent;
import jakarta.transaction.Transactional;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import com.sheshape.model.profile.FitnessProfile;
import com.sheshape.repository.profile.FitnessProfileRepository;
import java.util.ArrayList;
import java.util.Collections;


import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class GymProgramServiceImpl implements GymProgramService {
    private final GymProgramRepository gymProgramRepository;
private final GymSessionRepository gymSessionRepository;
private final UserRepository userRepository;
private final UserGymProgramRepository userGymProgramRepository;
private final ApplicationEventPublisher eventPublisher;
private final FitnessProfileRepository fitnessProfileRepository;

public GymProgramServiceImpl(
        GymProgramRepository gymProgramRepository,
        GymSessionRepository gymSessionRepository,
        UserRepository userRepository,
        UserGymProgramRepository userGymProgramRepository,
        ApplicationEventPublisher eventPublisher,
        FitnessProfileRepository fitnessProfileRepository) {
    this.gymProgramRepository = gymProgramRepository;
    this.gymSessionRepository = gymSessionRepository;
    this.userRepository = userRepository;
    this.userGymProgramRepository = userGymProgramRepository;
    this.eventPublisher = eventPublisher;
    this.fitnessProfileRepository = fitnessProfileRepository;
}

    @Override
    public List<GymProgramDto> getAllGymPrograms() {
        return gymProgramRepository.findAll().stream()
                .map(GymProgramDto::new)
                .collect(Collectors.toList());
    }

    @Override
    public List<GymProgramDto> getActiveGymPrograms() {
        return gymProgramRepository.findByIsActiveTrue().stream()
                .map(GymProgramDto::new)
                .collect(Collectors.toList());
    }

    @Override
    public GymProgramDto getGymProgramById(Long id) {
        GymProgram program = gymProgramRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Gym program not found with id: " + id));

        return new GymProgramDto(program);
    }

    @Override
    public List<GymProgramDto> getGymProgramsByTrainer(Long trainerId) {
        List<GymProgram> programs = gymProgramRepository.findByTrainerId(trainerId);

        return programs.stream()
                .map(program -> {
                    GymProgramDto dto = new GymProgramDto(program);
                    // Manually set enrolled count to avoid lazy loading issues
                    int enrolledCount = userGymProgramRepository.findByProgramId(program.getId())
                            .stream()
                            .filter(userProgram -> userProgram.getStatus() == UserGymProgram.Status.ACTIVE)
                            .toList()
                            .size();
                    dto.setEnrolledCount(enrolledCount);
                    return dto;
                })
                .collect(Collectors.toList());
    }

    @Override
@Transactional
public GymProgramDto createGymProgram(GymProgramDto gymProgramDto) {
    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
    User trainer = userRepository.findByEmail(authentication.getName())
            .orElseThrow(() -> new ResourceNotFoundException("Trainer not found"));

    if (trainer.getRole() != User.Role.TRAINER && trainer.getRole() != User.Role.ADMIN) {
        throw new AccessDeniedException("Only trainers can create gym programs");
    }

    GymProgram program = new GymProgram();
    program.setTitle(gymProgramDto.getTitle());
    program.setDescription(gymProgramDto.getDescription());
    program.setImageUrl(gymProgramDto.getImageUrl());
    program.setTrainer(trainer);
    program.setDifficultyLevel(GymProgram.DifficultyLevel.valueOf(gymProgramDto.getDifficultyLevel()));
    program.setDurationDays(gymProgramDto.getDurationDays());
    program.setPrice(gymProgramDto.getPrice());
    program.setIsActive(true);
    
    // ADD THESE LINES - Set the missing fields
    if (gymProgramDto.getCategory() != null && !gymProgramDto.getCategory().isEmpty()) {
        try {
            program.setCategory(GymProgram.ProgramCategory.valueOf(gymProgramDto.getCategory()));
        } catch (IllegalArgumentException e) {
            // If category doesn't match enum, set to null
            program.setCategory(null);
        }
    }
    
    program.setTags(gymProgramDto.getTags());
    program.setTargetGoals(gymProgramDto.getTargetGoals());
    program.setEquipmentNeeded(gymProgramDto.getEquipmentNeeded());
    program.setBodyFocus(gymProgramDto.getBodyFocus());

    GymProgram savedProgram = gymProgramRepository.save(program);

    // *** NOTIFICATION EVENT: Publish event to notify users about new program ***
    eventPublisher.publishEvent(new ProgramCreatedEvent(
            savedProgram.getId(),
            savedProgram.getTitle(),
            trainer.getId()
    ));

    return new GymProgramDto(savedProgram);
}
   @Override
@Transactional
public GymProgramDto updateGymProgram(Long id, GymProgramDto gymProgramDto) {
    GymProgram program = gymProgramRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Gym program not found with id: " + id));

    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
    User currentUser = userRepository.findByEmail(authentication.getName())
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

    if (!program.getTrainer().getId().equals(currentUser.getId()) &&
            currentUser.getRole() != User.Role.ADMIN) {
        throw new AccessDeniedException("You cannot update this gym program");
    }

    program.setTitle(gymProgramDto.getTitle());
    program.setDescription(gymProgramDto.getDescription());
    program.setImageUrl(gymProgramDto.getImageUrl());
    program.setDifficultyLevel(GymProgram.DifficultyLevel.valueOf(gymProgramDto.getDifficultyLevel()));
    program.setDurationDays(gymProgramDto.getDurationDays());
    program.setPrice(gymProgramDto.getPrice());
    program.setIsActive(gymProgramDto.getIsActive());
    
    // ADD THESE LINES
    if (gymProgramDto.getCategory() != null && !gymProgramDto.getCategory().isEmpty()) {
        try {
            program.setCategory(GymProgram.ProgramCategory.valueOf(gymProgramDto.getCategory()));
        } catch (IllegalArgumentException e) {
            program.setCategory(null);
        }
    }
    
    program.setTags(gymProgramDto.getTags());
    program.setTargetGoals(gymProgramDto.getTargetGoals());
    program.setEquipmentNeeded(gymProgramDto.getEquipmentNeeded());
    program.setBodyFocus(gymProgramDto.getBodyFocus());

    GymProgram updatedProgram = gymProgramRepository.save(program);

    return new GymProgramDto(updatedProgram);
}

    @Override
    @Transactional
    public void deleteGymProgram(Long id) {
        GymProgram program = gymProgramRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Gym program not found with id: " + id));

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        User currentUser = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!program.getTrainer().getId().equals(currentUser.getId()) &&
                currentUser.getRole() != User.Role.ADMIN) {
            throw new AccessDeniedException("You cannot delete this gym program");
        }

        gymProgramRepository.delete(program);
    }

    @Override
    public List<GymSessionDto> getSessionsByProgramId(Long programId) {
        GymProgram program = gymProgramRepository.findById(programId)
                .orElseThrow(() -> new ResourceNotFoundException("Gym program not found with id: " + programId));

        return program.getSessions().stream()
                .map(GymSessionDto::new)
                .collect(Collectors.toList());
    }

    @Override
    public GymSessionDto getSessionById(Long sessionId) {
        GymSession session = gymSessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Gym session not found with id: " + sessionId));

        return new GymSessionDto(session);
    }

    @Override
    @Transactional
    public GymSessionDto createSession(Long programId, GymSessionDto sessionDto) {
        GymProgram program = gymProgramRepository.findById(programId)
                .orElseThrow(() -> new ResourceNotFoundException("Gym program not found with id: " + programId));

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        User currentUser = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!program.getTrainer().getId().equals(currentUser.getId()) &&
                currentUser.getRole() != User.Role.ADMIN) {
            throw new AccessDeniedException("You cannot create sessions for this gym program");
        }

        GymSession session = new GymSession();
        session.setProgram(program);
        session.setTitle(sessionDto.getTitle());
        session.setDescription(sessionDto.getDescription());
        session.setVideoUrl(sessionDto.getVideoUrl());
        session.setDurationMinutes(sessionDto.getDurationMinutes());
        session.setSessionOrder(sessionDto.getSessionOrder());

        GymSession savedSession = gymSessionRepository.save(session);

        // *** NOTIFICATION EVENT: Publish event to notify enrolled users about new session ***
        eventPublisher.publishEvent(new SessionAddedEvent(
                savedSession.getId(),
                savedSession.getTitle(),
                program.getId(),
                program.getTitle()
        ));

        return new GymSessionDto(savedSession);
    }

    @Override
    @Transactional
    public GymSessionDto updateSession(Long sessionId, GymSessionDto sessionDto) {
        GymSession session = gymSessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Gym session not found with id: " + sessionId));

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        User currentUser = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!session.getProgram().getTrainer().getId().equals(currentUser.getId()) &&
                currentUser.getRole() != User.Role.ADMIN) {
            throw new AccessDeniedException("You cannot update this gym session");
        }

        session.setTitle(sessionDto.getTitle());
        session.setDescription(sessionDto.getDescription());
        session.setVideoUrl(sessionDto.getVideoUrl());
        session.setDurationMinutes(sessionDto.getDurationMinutes());
        session.setSessionOrder(sessionDto.getSessionOrder());

        GymSession updatedSession = gymSessionRepository.save(session);

        return new GymSessionDto(updatedSession);
    }

    @Override
    @Transactional
    public void deleteSession(Long sessionId) {
        GymSession session = gymSessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Gym session not found with id: " + sessionId));

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        User currentUser = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!session.getProgram().getTrainer().getId().equals(currentUser.getId()) &&
                currentUser.getRole() != User.Role.ADMIN) {
            throw new AccessDeniedException("You cannot delete this gym session");
        }

        gymSessionRepository.delete(session);
    }

    @Override
    public List<UserGymProgramDto> getUserGymPrograms(Long userId) {
        return userGymProgramRepository.findByUserId(userId).stream()
                .map(UserGymProgramDto::new)
                .collect(Collectors.toList());
    }

    @Override
    public List<UserGymProgramDto> getUsersForGymProgram(Long programId) {
        return userGymProgramRepository.findByProgramId(programId).stream()
                .map(UserGymProgramDto::new)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public UserGymProgramDto purchaseGymProgram(Long userId, Long programId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        GymProgram program = gymProgramRepository.findById(programId)
                .orElseThrow(() -> new ResourceNotFoundException("Gym program not found with id: " + programId));

        // Check if the program is active
        if (!program.getIsActive()) {
            throw new BadRequestException("This gym program is not available for purchase");
        }

        // IMPROVED: Check if the user already has this program (regardless of status)
        Optional<UserGymProgram> existingProgram = userGymProgramRepository.findByUserIdAndProgramId(userId, programId);

        if (existingProgram.isPresent()) {
            UserGymProgram userProgram = existingProgram.get();

            // If program is active, throw specific error
            if (userProgram.getStatus() == UserGymProgram.Status.ACTIVE) {
                throw new BadRequestException("ALREADY_ENROLLED");
            }

            // If program was expired or cancelled, allow re-enrollment by reactivating it
            userProgram.setStatus(UserGymProgram.Status.ACTIVE);
            userProgram.setPurchaseDate(LocalDateTime.now());
            LocalDateTime newExpiryDate = LocalDateTime.now().plusDays(program.getDurationDays());
            userProgram.setExpiryDate(newExpiryDate);

            UserGymProgram reactivatedProgram = userGymProgramRepository.save(userProgram);
            
            // *** NOTIFICATION EVENT: Publish event to notify trainer about re-enrollment ***
            String userName = user.getProfile() != null ? 
                    user.getProfile().getFirstName() + " " + user.getProfile().getLastName() : 
                    user.getEmail();
            
            eventPublisher.publishEvent(new UserEnrolledEvent(
                    user.getId(),
                    userName,
                    program.getId(),
                    program.getTitle(),
                    program.getTrainer().getId()
            ));
            
            return new UserGymProgramDto(reactivatedProgram);
        }

        // Create new user-program association
        UserGymProgram userProgram = new UserGymProgram();
        userProgram.setUser(user);
        userProgram.setProgram(program);
        userProgram.setPurchaseDate(LocalDateTime.now());

        // Set expiry date based on program duration
        LocalDateTime expiryDate = LocalDateTime.now().plusDays(program.getDurationDays());
        userProgram.setExpiryDate(expiryDate);
        userProgram.setStatus(UserGymProgram.Status.ACTIVE);

        UserGymProgram savedUserProgram = userGymProgramRepository.save(userProgram);

        // *** NOTIFICATION EVENT: Publish event to notify trainer about enrollment ***
        String userName = user.getProfile() != null ? 
                user.getProfile().getFirstName() + " " + user.getProfile().getLastName() : 
                user.getEmail();
        
        eventPublisher.publishEvent(new UserEnrolledEvent(
                user.getId(),
                userName,
                program.getId(),
                program.getTitle(),
                program.getTrainer().getId()
        ));

        return new UserGymProgramDto(savedUserProgram);
    }

    @Override
    @Transactional
    public UserGymProgramDto updateUserGymProgramStatus(Long userId, Long programId, String status) {
        UserGymProgram userProgram = userGymProgramRepository.findByUserIdAndProgramId(userId, programId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User program association not found for user: " + userId + " and program: " + programId));

        try {
            userProgram.setStatus(UserGymProgram.Status.valueOf(status.toUpperCase()));
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid status: " + status);
        }

        UserGymProgram updatedUserProgram = userGymProgramRepository.save(userProgram);

        return new UserGymProgramDto(updatedUserProgram);
    }

    @Override
    @Transactional
    public UserGymProgramDto updateLastWatchedSession(Long userId, Long programId, Long sessionId) {
        UserGymProgram userProgram = userGymProgramRepository.findByUserIdAndProgramId(userId, programId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User program association not found for user: " + userId + " and program: " + programId));

        // Verify the session belongs to the program
        GymSession session = gymSessionRepository.findById(sessionId)
                .orElseThrow(() -> new ResourceNotFoundException("Gym session not found with id: " + sessionId));

        if (!session.getProgram().getId().equals(programId)) {
            throw new BadRequestException("Session does not belong to this program");
        }

        userProgram.setLastWatchedSessionId(sessionId);

        UserGymProgram updatedUserProgram = userGymProgramRepository.save(userProgram);

        return new UserGymProgramDto(updatedUserProgram);
    }
   @Override
public List<GymSessionDto> getSuggestedSessionsForUser() {
    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
    User currentUser = userRepository.findByEmail(authentication.getName())
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

    // Get user's fitness profile
    Optional<FitnessProfile> fitnessProfileOpt = fitnessProfileRepository.findByUserId(currentUser.getId());
    
    List<GymProgram> suggestedPrograms = new ArrayList<>();
    
    if (fitnessProfileOpt.isPresent()) {
        FitnessProfile fitnessProfile = fitnessProfileOpt.get();
        String primaryGoal = fitnessProfile.getPrimaryGoal() != null ? 
                fitnessProfile.getPrimaryGoal().name() : null;
        
        // Priority 1: Match targetGoals with primaryGoal
        if (primaryGoal != null) {
            List<GymProgram> allPrograms = gymProgramRepository.findByIsActiveTrue();
            suggestedPrograms = allPrograms.stream()
                    .filter(p -> p.getTargetGoals() != null && 
                            p.getTargetGoals().contains(primaryGoal))
                    .collect(Collectors.toList());
        }
        
        // Priority 2: If no match, use difficulty level
        if (suggestedPrograms.isEmpty() && fitnessProfile.getFitnessLevel() != null) {
            GymProgram.DifficultyLevel difficulty;
            switch (fitnessProfile.getFitnessLevel()) {
                case BEGINNER:
                    difficulty = GymProgram.DifficultyLevel.BEGINNER;
                    break;
                case INTERMEDIATE:
                    difficulty = GymProgram.DifficultyLevel.INTERMEDIATE;
                    break;
                case ADVANCED:
                case EXPERT:
                    difficulty = GymProgram.DifficultyLevel.ADVANCED;
                    break;
                default:
                    difficulty = GymProgram.DifficultyLevel.BEGINNER;
            }
            suggestedPrograms = gymProgramRepository.findByDifficultyLevel(difficulty);
        }
    }
    
    // Fallback: get all active programs
    if (suggestedPrograms.isEmpty()) {
        suggestedPrograms = gymProgramRepository.findByIsActiveTrue();
    }
    
    // Collect sessions from suggested programs
    List<GymSessionDto> allSessions = new ArrayList<>();
    for (GymProgram program : suggestedPrograms) {
        for (GymSession session : program.getSessions()) {
            GymSessionDto dto = new GymSessionDto(session);
            dto.setProgramTitle(program.getTitle());
            allSessions.add(dto);
        }
    }
    
    // Shuffle and limit to 6 sessions
    Collections.shuffle(allSessions);
    return allSessions.stream().limit(6).collect(Collectors.toList());
}
}