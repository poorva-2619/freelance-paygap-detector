package com.freelancedetector.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
public class DashboardSummaryDTO {
    private BigDecimal totalEarned = BigDecimal.ZERO;
    private BigDecimal totalPending = BigDecimal.ZERO;
    private BigDecimal avgHourlyRate = BigDecimal.ZERO;
    private BigDecimal marketBenchmarkRate = BigDecimal.ZERO;
    private BigDecimal payGapPercentage = BigDecimal.ZERO;
    private Integer totalClients = 0;
    private Integer totalProjects = 0;
    private Integer completedProjects = 0;
    private Integer ongoingProjects = 0;
    private List<MonthlyEarningDTO> monthlyEarnings;
    private Map<String, Integer> riskDistribution;
}
