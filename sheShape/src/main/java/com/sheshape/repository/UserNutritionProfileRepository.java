package com.sheshape.repository;

import com.sheshape.model.UserNutritionProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserNutritionProfileRepository extends JpaRepository<UserNutritionProfile, Long> {
    
    Optional<UserNutritionProfile> findByUser_Id(Long userId);
    
    Optional<UserNutritionProfile> findByUser_IdAndIsActiveTrue(Long userId);
    
    boolean existsByUser_Id(Long userId);
}