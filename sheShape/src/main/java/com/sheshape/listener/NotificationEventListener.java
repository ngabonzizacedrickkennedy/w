package com.sheshape.listener;

import com.sheshape.event.OrderPlacedEvent;
import com.sheshape.event.ProgramCreatedEvent;
import com.sheshape.event.SessionAddedEvent;
import com.sheshape.event.UserEnrolledEvent;
import com.sheshape.event.UserRegisteredEvent;
import com.sheshape.model.Authority;
import com.sheshape.model.GymProgram;
import com.sheshape.model.User;
import com.sheshape.model.UserGymProgram;
import com.sheshape.repository.UserGymProgramRepository;
import com.sheshape.repository.UserRepository;
import com.sheshape.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import java.util.List;
import java.util.stream.Collectors;

@Component
@RequiredArgsConstructor
@Slf4j
public class NotificationEventListener {
    
    private final NotificationService notificationService;
    private final UserRepository userRepository;
    private final UserGymProgramRepository userGymProgramRepository;
    
    /**
     * Listen for program creation and notify all users
     */
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleProgramCreated(ProgramCreatedEvent event) {
        try {
            log.info("Handling ProgramCreatedEvent for program: {}", event.getProgramTitle());
            
            // Get all users with USER role to notify them
            List<User> users = userRepository.findAll();
            List<Long> userIds = users.stream()
                    .filter(user -> user.getAuthorities().stream()
                            .anyMatch(auth -> "ROLE_USER".equals(auth.getName())))
                    .map(User::getId)
                    .collect(Collectors.toList());
            
            if (!userIds.isEmpty()) {
                notificationService.notifyNewProgramCreated(
                        event.getProgramId(),
                        event.getProgramTitle(),
                        userIds
                );
                log.info("Sent program created notifications to {} users", userIds.size());
            }
        } catch (Exception e) {
            log.error("Error handling program created event", e);
        }
    }
    
    /**
     * Listen for session addition and notify enrolled users
     */
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleSessionAdded(SessionAddedEvent event) {
        try {
            log.info("Handling SessionAddedEvent for session: {}", event.getSessionTitle());
            
            // Get all users enrolled in this program
            List<UserGymProgram> enrollments = userGymProgramRepository
        .findByProgramIdAndStatus(event.getProgramId(), UserGymProgram.Status.ACTIVE);
            List<Long> enrolledUserIds = enrollments.stream()
                    .map(enrollment -> enrollment.getUser().getId())
                    .collect(Collectors.toList());
            
            if (!enrolledUserIds.isEmpty()) {
                notificationService.notifySessionAdded(
                        event.getProgramId(),
                        event.getProgramTitle(),
                        event.getSessionId(),
                        event.getSessionTitle(),
                        enrolledUserIds
                );
                log.info("Sent session added notifications to {} enrolled users", enrolledUserIds.size());
            }
        } catch (Exception e) {
            log.error("Error handling session added event", e);
        }
    }
    
    /**
     * Listen for user enrollment and notify the trainer
     */
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleUserEnrolled(UserEnrolledEvent event) {
        try {
            log.info("Handling UserEnrolledEvent for user: {}", event.getUserName());
            
            notificationService.notifyUserEnrolled(
                    event.getTrainerId(),
                    event.getUserName(),
                    event.getProgramTitle(),
                    event.getProgramId()
            );
            log.info("Sent enrollment notification to trainer ID: {}", event.getTrainerId());
        } catch (Exception e) {
            log.error("Error handling user enrolled event", e);
        }
    }
    
    /**
     * Listen for new user registration and notify admins
     */
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleUserRegistered(UserRegisteredEvent event) {
        try {
            log.info("Handling UserRegisteredEvent for user: {}", event.getUserName());
            
            // Get all admin users
            List<User> admins = userRepository.findAll().stream()
                    .filter(user -> user.getAuthorities().stream()
                            .anyMatch(auth -> "ROLE_ADMIN".equals(auth.getName())))
                    .collect(Collectors.toList());
            
            List<Long> adminIds = admins.stream()
                    .map(User::getId)
                    .collect(Collectors.toList());
            
            if (!adminIds.isEmpty()) {
                notificationService.notifyAdminNewUser(
                        adminIds,
                        event.getUserName(),
                        event.getUserId()
                );
                log.info("Sent new user notification to {} admins", adminIds.size());
            }
        } catch (Exception e) {
            log.error("Error handling user registered event", e);
        }
    }
    
    /**
     * Listen for order placement and notify admins
     */
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleOrderPlaced(OrderPlacedEvent event) {
        try {
            log.info("Handling OrderPlacedEvent for order: {}", event.getOrderNumber());
            
            // Get all admin users
            List<User> admins = userRepository.findAll().stream()
                    .filter(user -> user.getAuthorities().stream()
                            .anyMatch(auth -> "ROLE_ADMIN".equals(auth.getName())))
                    .collect(Collectors.toList());
            
            List<Long> adminIds = admins.stream()
                    .map(User::getId)
                    .collect(Collectors.toList());
            
            if (!adminIds.isEmpty()) {
                notificationService.notifyAdminNewOrder(
                        adminIds,
                        event.getOrderNumber(),
                        event.getOrderId(),
                        event.getUserName()
                );
                log.info("Sent new order notification to {} admins", adminIds.size());
            }
        } catch (Exception e) {
            log.error("Error handling order placed event", e);
        }
    }
}