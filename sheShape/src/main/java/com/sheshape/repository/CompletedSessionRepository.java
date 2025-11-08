package com.sheshape.repository;

import com.sheshape.model.CompletedSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CompletedSessionRepository extends JpaRepository<CompletedSession, Long> {
    
    // Find if a user has completed a specific session
    Optional<CompletedSession> findByUserIdAndSessionId(Long userId, Long sessionId);
    
    // Get all completed sessions for a user in a specific program
    @Query("SELECT cs FROM CompletedSession cs " +
           "JOIN cs.session s " +
           "WHERE cs.user.id = :userId AND s.program.id = :programId")
    List<CompletedSession> findByUserIdAndProgramId(Long userId, Long programId);
    
    // Count completed sessions for a user in a program
    @Query("SELECT COUNT(cs) FROM CompletedSession cs " +
           "JOIN cs.session s " +
           "WHERE cs.user.id = :userId AND s.program.id = :programId")
    long countCompletedSessionsByUserAndProgram(Long userId, Long programId);
    
    // Get all completed sessions for a user
    List<CompletedSession> findByUserId(Long userId);
}