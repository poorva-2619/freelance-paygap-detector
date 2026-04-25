package com.freelancedetector.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class ClientPerformanceDTO {
    private String clientName;
    private BigDecimal totalPaid;
    private Double avgPaymentDelay;
    private BigDecimal trustScore;
    private Integer projectCount;
    private String riskLevel;
}
