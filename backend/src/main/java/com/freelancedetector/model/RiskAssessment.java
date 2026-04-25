package com.freelancedetector.model;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "risk_assessments")
@Data
public class RiskAssessment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "risk_id")
    private Long riskId;

    @Column(name = "project_id", nullable = false, unique = true)
    private Long projectId;

    @Column(name = "delay_score")
    private BigDecimal delayScore = BigDecimal.ZERO;

    @Column(name = "underpayment_score")
    private BigDecimal underpaymentScore = BigDecimal.ZERO;

    @Column(name = "revision_score")
    private BigDecimal revisionScore = BigDecimal.ZERO;

    @Column(name = "unpaid_hours_score")
    private BigDecimal unpaidHoursScore = BigDecimal.ZERO;

    @Column(name = "total_risk_score")
    private BigDecimal totalRiskScore = BigDecimal.ZERO;

    @Column(name = "risk_level")
    private String riskLevel = "LOW";

    @Column(name = "calculated_at", insertable = false, updatable = false)
    private LocalDateTime calculatedAt;
}
