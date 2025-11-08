package com.sheshape.controller;

import com.sheshape.dto.NotificationDto;
import com.sheshape.service.NotificationService;
import com.sheshape.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {
    
    private final NotificationService notificationService;
    private final UserService userService;
    
    /**
     * Get all notifications for the current user
     */
    @GetMapping
    public ResponseEntity<List<NotificationDto>> getCurrentUserNotifications() {
        Long userId = userService.getCurrentUser().getId();
        List<NotificationDto> notifications = notificationService.getUserNotifications(userId);
        return ResponseEntity.ok(notifications);
    }
    
    /**
     * Get unread notifications for the current user
     */
    @GetMapping("/unread")
    public ResponseEntity<List<NotificationDto>> getUnreadNotifications() {
        Long userId = userService.getCurrentUser().getId();
        List<NotificationDto> notifications = notificationService.getUnreadNotifications(userId);
        return ResponseEntity.ok(notifications);
    }
    
    /**
     * Get notifications with pagination
     */
    @GetMapping("/paginated")
    public ResponseEntity<Page<NotificationDto>> getNotificationsPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Long userId = userService.getCurrentUser().getId();
        Page<NotificationDto> notifications = notificationService.getUserNotificationsPaginated(userId, page, size);
        return ResponseEntity.ok(notifications);
    }
    
    /**
     * Count unread notifications
     */
    @GetMapping("/unread/count")
    public ResponseEntity<Map<String, Long>> countUnreadNotifications() {
        Long userId = userService.getCurrentUser().getId();
        Long count = notificationService.countUnreadNotifications(userId);
        return ResponseEntity.ok(Map.of("unreadCount", count));
    }
    
    /**
     * Mark a specific notification as read
     */
    @PutMapping("/{id}/read")
    public ResponseEntity<NotificationDto> markAsRead(@PathVariable Long id) {
        NotificationDto notification = notificationService.markAsRead(id);
        return ResponseEntity.ok(notification);
    }
    
    /**
     * Mark all notifications as read for current user
     */
    @PutMapping("/mark-all-read")
    public ResponseEntity<Map<String, Object>> markAllAsRead() {
        Long userId = userService.getCurrentUser().getId();
        int markedCount = notificationService.markAllAsRead(userId);
        return ResponseEntity.ok(Map.of(
                "success", true,
                "markedCount", markedCount
        ));
    }
    
    /**
     * Delete a notification
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteNotification(@PathVariable Long id) {
        notificationService.deleteNotification(id);
        return ResponseEntity.noContent().build();
    }
    
    /**
     * Cleanup old read notifications (30+ days old)
     */
    @DeleteMapping("/cleanup")
    public ResponseEntity<Map<String, Object>> cleanupOldNotifications() {
        Long userId = userService.getCurrentUser().getId();
        int deletedCount = notificationService.cleanupOldNotifications(userId);
        return ResponseEntity.ok(Map.of(
                "success", true,
                "deletedCount", deletedCount
        ));
    }
    
    /**
     * Admin endpoint: Get notifications for any user
     */
    @GetMapping("/user/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<NotificationDto>> getUserNotifications(@PathVariable Long userId) {
        List<NotificationDto> notifications = notificationService.getUserNotifications(userId);
        return ResponseEntity.ok(notifications);
    }
}