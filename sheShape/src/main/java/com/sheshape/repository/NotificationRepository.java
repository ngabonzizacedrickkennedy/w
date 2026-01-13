package com.sheshape.repository;

import com.sheshape.model.Notification;
import com.sheshape.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    
    
    List<Notification> findByUserOrderByCreatedAtDesc(User user);
    
    
    List<Notification> findByUserAndIsReadFalseOrderByCreatedAtDesc(User user);
    

    Page<Notification> findByUserOrderByCreatedAtDesc(User user, Pageable pageable);
    
   
    Long countByUserAndIsReadFalse(User user);
    
   
    List<Notification> findByUserAndTypeOrderByCreatedAtDesc(User user, Notification.NotificationType type);
    
   
    @Modifying
    @Query("UPDATE Notification n SET n.isRead = true, n.readAt = :readAt WHERE n.user = :user AND n.isRead = false")
    int markAllAsReadForUser(@Param("user") User user, @Param("readAt") LocalDateTime readAt);
    
 
    @Modifying
    @Query("DELETE FROM Notification n WHERE n.user = :user AND n.isRead = true AND n.readAt < :cutoffDate")
    int deleteOldReadNotifications(@Param("user") User user, @Param("cutoffDate") LocalDateTime cutoffDate);
    
   
    List<Notification> findByRelatedEntityIdAndRelatedEntityType(Long entityId, String entityType);
}