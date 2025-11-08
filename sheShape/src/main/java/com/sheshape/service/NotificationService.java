package com.sheshape.service;

import com.sheshape.dto.NotificationDto;
import com.sheshape.model.Notification;
import com.sheshape.model.User;
import com.sheshape.repository.NotificationRepository;
import com.sheshape.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificationService {
    
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    
    /**
     * Create a notification for a specific user
     */
    @Transactional
    public NotificationDto createNotification(Long userId, String title, String message, 
                                             Notification.NotificationType type,
                                             Long relatedEntityId, String relatedEntityType) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType(type);
        notification.setIsRead(false);
        notification.setRelatedEntityId(relatedEntityId);
        notification.setRelatedEntityType(relatedEntityType);
        
        Notification saved = notificationRepository.save(notification);
        return NotificationDto.fromEntity(saved);
    }
    
    /**
     * Create notifications for multiple users (bulk)
     */
    @Transactional
    public List<NotificationDto> createBulkNotifications(List<Long> userIds, String title, String message,
                                                        Notification.NotificationType type,
                                                        Long relatedEntityId, String relatedEntityType) {
        List<User> users = userRepository.findAllById(userIds);
        
        List<Notification> notifications = users.stream()
                .map(user -> {
                    Notification notification = new Notification();
                    notification.setUser(user);
                    notification.setTitle(title);
                    notification.setMessage(message);
                    notification.setType(type);
                    notification.setIsRead(false);
                    notification.setRelatedEntityId(relatedEntityId);
                    notification.setRelatedEntityType(relatedEntityType);
                    return notification;
                })
                .collect(Collectors.toList());
        
        List<Notification> saved = notificationRepository.saveAll(notifications);
        return saved.stream()
                .map(NotificationDto::fromEntity)
                .collect(Collectors.toList());
    }
    
    /**
     * Get all notifications for a user
     */
    @Transactional(readOnly = true)
    public List<NotificationDto> getUserNotifications(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        
        List<Notification> notifications = notificationRepository.findByUserOrderByCreatedAtDesc(user);
        return notifications.stream()
                .map(NotificationDto::fromEntity)
                .collect(Collectors.toList());
    }
    
    /**
     * Get unread notifications for a user
     */
    @Transactional(readOnly = true)
    public List<NotificationDto> getUnreadNotifications(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        
        List<Notification> notifications = notificationRepository.findByUserAndIsReadFalseOrderByCreatedAtDesc(user);
        return notifications.stream()
                .map(NotificationDto::fromEntity)
                .collect(Collectors.toList());
    }
    
    /**
     * Get notifications with pagination
     */
    @Transactional(readOnly = true)
    public Page<NotificationDto> getUserNotificationsPaginated(Long userId, int page, int size) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        
        Pageable pageable = PageRequest.of(page, size);
        Page<Notification> notifications = notificationRepository.findByUserOrderByCreatedAtDesc(user, pageable);
        
        return notifications.map(NotificationDto::fromEntity);
    }
    
    /**
     * Count unread notifications for a user
     */
    @Transactional(readOnly = true)
    public Long countUnreadNotifications(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        
        return notificationRepository.countByUserAndIsReadFalse(user);
    }
    
    /**
     * Mark a notification as read
     */
    @Transactional
    public NotificationDto markAsRead(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found with id: " + notificationId));
        
        notification.markAsRead();
        Notification updated = notificationRepository.save(notification);
        return NotificationDto.fromEntity(updated);
    }
    
    /**
     * Mark all notifications as read for a user
     */
    @Transactional
    public int markAllAsRead(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        
        return notificationRepository.markAllAsReadForUser(user, LocalDateTime.now());
    }
    
    /**
     * Delete a notification
     */
    @Transactional
    public void deleteNotification(Long notificationId) {
        notificationRepository.deleteById(notificationId);
    }
    
    /**
     * Delete old read notifications (older than 30 days)
     */
    @Transactional
    public int cleanupOldNotifications(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));
        
        LocalDateTime cutoffDate = LocalDateTime.now().minusDays(30);
        return notificationRepository.deleteOldReadNotifications(user, cutoffDate);
    }
    
    // ========== SPECIFIC NOTIFICATION CREATORS ==========
    
    /**
     * Notify users when a new program is created
     */
    @Transactional
    public void notifyNewProgramCreated(Long programId, String programTitle, List<Long> subscribedUserIds) {
        createBulkNotifications(
                subscribedUserIds,
                "New Program Available! 🎉",
                "A new program \"" + programTitle + "\" is now available. Check it out!",
                Notification.NotificationType.PROGRAM_CREATED,
                programId,
                "PROGRAM"
        );
    }
    
    /**
     * Notify users when a new session is added to a program they enrolled in
     */
    @Transactional
    public void notifySessionAdded(Long programId, String programTitle, Long sessionId, 
                                   String sessionTitle, List<Long> enrolledUserIds) {
        createBulkNotifications(
                enrolledUserIds,
                "New Session Added! 💪",
                "A new session \"" + sessionTitle + "\" has been added to your program \"" + programTitle + "\".",
                Notification.NotificationType.SESSION_ADDED,
                sessionId,
                "SESSION"
        );
    }
    
    /**
     * Notify trainer when a user enrolls in their program
     */
    @Transactional
    public void notifyUserEnrolled(Long trainerId, String userName, String programTitle, Long programId) {
        createNotification(
                trainerId,
                "New Enrollment! 🎊",
                userName + " has enrolled in your program \"" + programTitle + "\".",
                Notification.NotificationType.USER_ENROLLED,
                programId,
                "PROGRAM"
        );
    }
    
    /**
     * Notify admin when a new user registers
     */
    @Transactional
    public void notifyAdminNewUser(List<Long> adminIds, String userName, Long userId) {
        createBulkNotifications(
                adminIds,
                "New User Registration 👋",
                "A new user \"" + userName + "\" has registered on the platform.",
                Notification.NotificationType.USER_REGISTERED,
                userId,
                "USER"
        );
    }
    
    /**
     * Notify admin when an order is placed
     */
    @Transactional
    public void notifyAdminNewOrder(List<Long> adminIds, String orderNumber, Long orderId, String userName) {
        createBulkNotifications(
                adminIds,
                "New Order Placed! 🛒",
                "Order #" + orderNumber + " has been placed by " + userName + ".",
                Notification.NotificationType.ORDER_PLACED,
                orderId,
                "ORDER"
        );
    }
}