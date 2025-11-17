package com.sheshape.repository;

import com.sheshape.model.LiveSessionViewer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface LiveSessionViewerRepository extends JpaRepository<LiveSessionViewer, Long> {
    
    @Query("SELECT v FROM LiveSessionViewer v WHERE v.session.id = :sessionId AND v.leftAt IS NULL")
    List<LiveSessionViewer> findActiveViewersBySessionId(Long sessionId);
    
    @Query("SELECT v FROM LiveSessionViewer v WHERE v.session.id = :sessionId AND v.user.id = :userId AND v.leftAt IS NULL")
    Optional<LiveSessionViewer> findActiveViewerBySessionAndUser(Long sessionId, Long userId);
}