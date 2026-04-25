package com.freelancedetector.repository;

import com.freelancedetector.model.MarketRate;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface MarketRateRepository extends JpaRepository<MarketRate, Long> {
    Optional<MarketRate> findBySpecializationAndExperienceLevel(String specialization, String experienceLevel);
}
