package com.freelancedetector.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data
public class PayGapAnalysisDTO {
    private BigDecimal userHourlyRate;
    private BigDecimal marketRate;
    private BigDecimal gapAmount;
    private BigDecimal gapPercentage;
    private String specialization;
    private String experienceLevel;
    private List<CommunityDataDTO> communityData;
    private List<ProjectRateDTO> rateByProject;
}
