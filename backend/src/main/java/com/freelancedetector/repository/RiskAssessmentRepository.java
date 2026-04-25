package com.freelancedetector.repository;

import com.freelancedetector.model.RiskAssessment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface RiskAssessmentRepository extends JpaRepository<RiskAssessment, Long> {
    List<RiskAssessment> findByProjectIdIn(List<Long> projectIds);
    Optional<RiskAssessment> findByProjectId(Long projectId);
}
