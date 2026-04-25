package com.freelancedetector.dto;

import lombok.Data;

@Data
public class RiskSummaryDTO {
    private Double avgRiskScore = 0.0;
    private Integer criticalProjects = 0;
    private Integer highRiskProjects = 0;
    private Integer mediumRiskProjects = 0;
    private Integer lowRiskProjects = 0;
    private String mostRiskyClient;
    private Long mostRiskyClientId;
    private Double mostRiskyClientScore = 0.0;
}
