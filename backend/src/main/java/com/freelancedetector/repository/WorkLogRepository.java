package com.freelancedetector.repository;

import com.freelancedetector.model.WorkLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.List;

public interface WorkLogRepository extends JpaRepository<WorkLog, Long> {
    List<WorkLog> findByProjectId(Long projectId);

    @Query("SELECT SUM(w.hoursWorked) FROM WorkLog w WHERE w.projectId = :projectId")
    BigDecimal sumHoursWorkedByProjectId(@Param("projectId") Long projectId);
}
