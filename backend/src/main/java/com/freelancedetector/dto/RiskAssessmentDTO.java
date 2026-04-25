package com.freelancedetector.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class RiskAssessmentDTO {
    private Long riskId;
    private Long projectId;
    private BigDecimal delayScore;
    private BigDecimal underpaymentScore;
    private BigDecimal revisionScore;
    private BigDecimal unpaidHoursScore;
    private BigDecimal totalRiskScore;
    private String riskLevel;
}
