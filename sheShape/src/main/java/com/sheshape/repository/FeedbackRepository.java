package com.sheshape.repository;

import com.sheshape.model.Feedback;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FeedbackRepository extends JpaRepository<Feedback, Long> {
    
    List<Feedback> findByUserIdOrderByCreatedAtDesc(Long userId);
    
    List<Feedback> findByStoryIsNotNullOrderByCreatedAtDesc();
    
    Optional<Feedback> findByUserIdAndProgramId(Long userId, Long programId);
    
    @Query("SELECT COUNT(f) FROM Feedback f WHERE f.isTransformed = true")
    Long countTransformed();
    
    @Query("SELECT AVG(f.rating) FROM Feedback f WHERE f.rating IS NOT NULL")
    Double getAverageRating();
}