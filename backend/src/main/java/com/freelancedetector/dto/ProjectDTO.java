package com.freelancedetector.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class ProjectDTO {
    private Long projectId;
    private Long clientId;
    private String clientName; 
    private String title;
    private String description;
    private String projectType;
    private BigDecimal agreedAmount;
    private Integer agreedHours;
    private Integer revisionLimit;
    private LocalDate deadline;
    private LocalDate startDate;
    private LocalDate completionDate;
    private String status;

    private BigDecimal totalPaid;
    private BigDecimal pendingAmount;
    private String riskLevel;
    private BigDecimal totalRiskScore;
    private BigDecimal effectiveHourlyRate;
    private BigDecimal totalHoursWorked;

    private List<PaymentDTO> payments;
    private List<WorkLogDTO> workLogs;
    private RiskAssessmentDTO riskAssessment;
}
