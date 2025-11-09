package com.sheshape.repository;

import com.sheshape.model.HomeSettings;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface HomeSettingsRepository extends JpaRepository<HomeSettings, Long> {
    Optional<HomeSettings> findFirstByOrderByIdDesc();
}