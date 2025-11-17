package com.sheshape.repository;

import com.sheshape.model.LiveSession;
import com.sheshape.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface LiveSessionRepository extends JpaRepository<LiveSession, Long> {
    Optional<LiveSession> findByTrainerAndStatus(User trainer, LiveSession.SessionStatus status);
    List<LiveSession> findByStatus(LiveSession.SessionStatus status);
    Optional<LiveSession> findByStreamKey(String streamKey);
}