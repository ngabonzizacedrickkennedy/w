package com.sheshape.repository;

import com.sheshape.model.ContactMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ContactMessageRepository extends JpaRepository<ContactMessage, Long> {
    List<ContactMessage> findByIsReadOrderByCreatedAtDesc(Boolean isRead);
    List<ContactMessage> findAllByOrderByCreatedAtDesc();
    Long countByIsRead(Boolean isRead);
}